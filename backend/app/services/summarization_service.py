"""
Conversation Summarization Service

Generates intelligent summaries of conversation history using LLM to manage
context window efficiently for long-running conversations.
"""
from typing import List, Optional
from datetime import datetime
from langchain.chat_models import init_chat_model
from langchain_core.messages import HumanMessage, AIMessage, SystemMessage
from sqlalchemy.orm import Session
from app.models.conversation import Conversation, Message


# Configuration
SUMMARIZATION_THRESHOLD = 10  # Trigger summarization after 10+ messages
RECENT_MESSAGES_WINDOW = 6    # Keep last 6 messages as recent context
MAX_SUMMARY_TOKENS = 500      # Target summary length


class SummarizationService:
    """Service for generating and managing conversation summaries."""

    def __init__(self):
        """Initialize the summarization service with LLM model."""
        # Use GPT-4o-mini for cost-effective summarization
        self.model = init_chat_model(
            "openai:gpt-4o-mini",
            temperature=0.3,  # Lower temperature for consistent summaries
            max_tokens=MAX_SUMMARY_TOKENS
        )

    def should_summarize(self, conversation: Conversation, db: Session) -> bool:
        """
        Determine if a conversation should be summarized.

        Triggers summarization when:
        - Conversation has more than SUMMARIZATION_THRESHOLD messages
        - No summary exists OR hasn't been summarized recently (>10 new messages)

        Args:
            conversation: Conversation object
            db: Database session

        Returns:
            Boolean indicating whether summarization should occur
        """
        # Count total messages
        message_count = db.query(Message).filter(
            Message.conversation_id == conversation.id
        ).count()

        if message_count < SUMMARIZATION_THRESHOLD:
            return False

        # If no summary exists, create one
        if not conversation.summary:
            return True

        # If summary exists, check if many new messages since last summarization
        if conversation.last_summarized_at:
            messages_since_summary = db.query(Message).filter(
                Message.conversation_id == conversation.id,
                Message.created_at > conversation.last_summarized_at
            ).count()

            # Summarize if 10+ new messages
            return messages_since_summary >= 10

        return True

    async def generate_summary(
        self,
        messages: List[Message],
        previous_summary: Optional[str] = None
    ) -> str:
        """
        Generate a summary of conversation messages using LLM.

        Strategy:
        - If previous summary exists, include it for context
        - Focus on: Student's goals, questions asked, advice given, next steps
        - Keep summary concise but informative (target 300-500 tokens)

        Args:
            messages: List of Message objects to summarize
            previous_summary: Optional previous summary for rolling updates

        Returns:
            Generated summary text
        """
        if not messages:
            return previous_summary or ""

        # Build the summarization prompt
        system_prompt = """You are a conversation summarizer for a student counseling platform.

Your task is to create a concise, informative summary of the conversation that preserves the most important context for future interactions.

Focus on:
1. Student's academic goals and target programs/countries
2. Key questions the student has asked
3. Important advice and guidance provided
4. Action items or next steps discussed
5. Any important decisions or preferences mentioned

Keep the summary in third person (e.g., "The student is interested in...").
Target length: 300-500 tokens.
Be specific and factual - avoid generic statements."""

        # Format the conversation
        conversation_text = ""

        if previous_summary:
            conversation_text += f"PREVIOUS SUMMARY:\n{previous_summary}\n\n"
            conversation_text += "NEW MESSAGES:\n"
        else:
            conversation_text += "FULL CONVERSATION:\n"

        for msg in messages:
            role = "Student" if msg.role == "user" else "Counselor"
            conversation_text += f"{role}: {msg.content}\n\n"

        # Create messages for LLM
        llm_messages = [
            SystemMessage(content=system_prompt),
            HumanMessage(content=f"{conversation_text}\n\nProvide a concise summary:")
        ]

        # Generate summary
        try:
            response = await self.model.ainvoke(llm_messages)
            summary = response.content.strip()
            return summary
        except Exception as e:
            print(f"Error generating summary: {e}")
            # Fallback: Return previous summary or simple concatenation
            if previous_summary:
                return previous_summary
            return "Summary generation failed. Conversation contains student inquiries about study abroad opportunities."

    async def summarize_conversation(
        self,
        conversation_id: str,
        db: Session,
        force: bool = False
    ) -> Optional[str]:
        """
        Summarize a conversation and update the database.

        Strategy:
        - Load messages that haven't been summarized yet
        - If previous summary exists, do a rolling update
        - Keep recent messages unsummarized for immediate context
        - Update conversation.summary and conversation.last_summarized_at

        Args:
            conversation_id: UUID of conversation to summarize
            db: Database session
            force: Force summarization even if threshold not met

        Returns:
            Generated summary or None if no summarization needed
        """
        # Load conversation
        conversation = db.query(Conversation).filter(
            Conversation.id == conversation_id
        ).first()

        if not conversation:
            return None

        # Check if summarization is needed
        if not force and not self.should_summarize(conversation, db):
            return conversation.summary

        # Load all messages ordered by time
        all_messages = db.query(Message).filter(
            Message.conversation_id == conversation_id
        ).order_by(Message.created_at).all()

        if len(all_messages) < SUMMARIZATION_THRESHOLD:
            return None

        # Determine which messages to summarize
        # Keep last RECENT_MESSAGES_WINDOW messages as "recent context" (not summarized)
        # Summarize everything before that
        messages_to_summarize = all_messages[:-RECENT_MESSAGES_WINDOW] if len(all_messages) > RECENT_MESSAGES_WINDOW else all_messages

        if not messages_to_summarize:
            return conversation.summary

        # Generate summary (with previous summary for rolling update)
        new_summary = await self.generate_summary(
            messages=messages_to_summarize,
            previous_summary=conversation.summary
        )

        # Update database
        conversation.summary = new_summary
        conversation.last_summarized_at = datetime.utcnow()
        db.commit()
        db.refresh(conversation)

        return new_summary

    def get_context_for_agent(
        self,
        conversation: Conversation,
        db: Session
    ) -> tuple[Optional[str], List[Message]]:
        """
        Get the appropriate context to pass to the agent.

        Returns:
        - Summary (if exists)
        - Recent messages (last RECENT_MESSAGES_WINDOW messages)

        Args:
            conversation: Conversation object
            db: Database session

        Returns:
            Tuple of (summary: Optional[str], recent_messages: List[Message])
        """
        # Get summary
        summary = conversation.summary

        # Get recent messages (last N messages for immediate context)
        recent_messages = db.query(Message).filter(
            Message.conversation_id == conversation.id
        ).order_by(Message.created_at.desc()).limit(RECENT_MESSAGES_WINDOW).all()

        # Reverse to chronological order
        recent_messages.reverse()

        return summary, recent_messages


# Singleton instance
_summarization_service = None

def get_summarization_service() -> SummarizationService:
    """Get or create the summarization service singleton."""
    global _summarization_service
    if _summarization_service is None:
        _summarization_service = SummarizationService()
    return _summarization_service
