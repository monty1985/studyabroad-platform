"""
Chat API endpoints for AI Counselor
Provides streaming chat interface with the counselor agent
"""
from fastapi import APIRouter, HTTPException, Depends
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from sqlalchemy.orm import Session
from typing import Optional
from langchain_core.messages import HumanMessage, AIMessage
import json
import sys
import os
import uuid
import time
from datetime import datetime

# Add backend directory to path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "../.."))

from agents.counselor_agent.agent import create_student_counselor_agent
from app.api.deps import get_current_user, get_db
from app.models.user import User, UserProfile
from app.models.conversation import Conversation, Message
from app.services.summarization_service import get_summarization_service
from app.services.context_builder import ContextBuilder
from app.core.config import settings
from intake_service.models import IntakeSession

router = APIRouter()


def log_debug(message: str):
    """Helper function to log debug messages when DEBUG_AGENT is enabled."""
    if settings.is_debug_mode:
        timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        print(f"\n[{timestamp}] {message}")


def log_debug_header(title: str):
    """Print a formatted debug header."""
    if settings.is_debug_mode:
        print("\n" + "=" * 80)
        print(f"  {title}")
        print("=" * 80)


class MessageRequest(BaseModel):
    """Request schema for sending a message"""
    message: str
    conversation_id: Optional[uuid.UUID] = None  # Optional - create new if not provided


class MessageResponse(BaseModel):
    """Response schema for message endpoint"""
    response: str


@router.post("/message")
async def send_message(
    request: MessageRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Send a message to the AI counselor and get streaming response.

    Phase 6.1: Full conversation persistence + user profile context
    - Creates new conversation if conversation_id not provided
    - Saves all messages to database
    - Passes user profile to agent for personalized responses
    - Loads conversation history for context

    Args:
        request: Message request with user's question and optional conversation_id
        db: Database session
        current_user: Authenticated user (from token)

    Returns:
        StreamingResponse with Server-Sent Events (SSE)
    """
    if not request.message or not request.message.strip():
        raise HTTPException(status_code=400, detail="Message cannot be empty")

    # Get or create conversation
    if request.conversation_id:
        conversation = db.query(Conversation).filter(
            Conversation.id == request.conversation_id,
            Conversation.user_id == current_user.id
        ).first()
        if not conversation:
            raise HTTPException(status_code=404, detail="Conversation not found")
    else:
        # Create new conversation
        conversation = Conversation(user_id=current_user.id)
        db.add(conversation)
        db.commit()
        db.refresh(conversation)

    # Get user profile for context
    profile = db.query(UserProfile).filter(UserProfile.user_id == current_user.id).first()

    # Get intake session for rich context (Phase 3: Context-Aware Maya)
    intake_session = ContextBuilder.get_intake_session(str(current_user.id), db)

    # Build rich context using ContextBuilder
    # This combines UserProfile + IntakeSession data into comprehensive context
    context_result = ContextBuilder.build_rich_context(
        user=current_user,
        profile=profile,
        intake_session=intake_session
    )

    # Extract context components
    user_context = context_result["formatted_string"]  # For system prompt
    context_dict = context_result["dict"]  # Full dict for agent
    welcome_message = context_result["welcome_message"]  # For first message
    completion_status = context_result["completion_status"]  # none/partial/complete

    # Debug logging: Show user message and context
    if settings.is_debug_mode:
        request_id = str(uuid.uuid4())[:8]
        log_debug_header(f"AGENT REQUEST - ID: {request_id}")
        log_debug(f"📥 USER MESSAGE:\n{request.message}")
        log_debug(f"\n👤 USER CONTEXT (formatted for prompt):\n{user_context}")
        log_debug(f"\n📊 COMPLETION STATUS: {completion_status}")
        if profile:
            log_debug("\n✓ User Profile: Found")
        else:
            log_debug("\n✗ User Profile: Not found")
        if intake_session:
            log_debug(f"✓ Intake Session: Found (Stage {intake_session.stage_pointer}/10)")
            if intake_session.completed_at:
                log_debug("✓ Intake: COMPLETED")
            else:
                log_debug("⚠ Intake: IN PROGRESS")
        else:
            log_debug("✗ Intake Session: Not found")

    # Get summarization service
    summarization_service = get_summarization_service()

    # Load conversation context: summary + recent messages (not all messages)
    conversation_summary, recent_messages = summarization_service.get_context_for_agent(
        conversation=conversation,
        db=db
    )

    # Convert recent messages to LangChain format for chat_history
    chat_history = [
        HumanMessage(content=msg.content) if msg.role == "user" else AIMessage(content=msg.content)
        for msg in recent_messages
    ]

    # Store conversation_id, summary, and title status for use in generator
    conversation_id = conversation.id
    conversation_has_title = conversation.title is not None

    # Save user message to database BEFORE streaming
    user_message = Message(
        conversation_id=conversation_id,
        role="user",
        content=request.message.strip()
    )
    db.add(user_message)
    db.commit()

    async def generate():
        """Generator function for true token-by-token streaming"""
        start_time = time.time()

        try:
            # Create agent WITH rich context from intake + profile (Phase 3: Context-Aware Maya)
            # Uses v2 prompt with context awareness and first message protocol
            agent = create_student_counselor_agent(
                user_context=user_context,
                user_profile=context_dict,  # Pass full rich context dict
                conversation_summary=conversation_summary,
                version="v2"  # Use context-aware prompt
            )

            # Debug: Show system prompt being used
            if settings.is_debug_mode:
                from agents.counselor_agent.prompts.prompt_manager import PromptManager
                system_prompt = PromptManager.get_system_prompt(
                    user_context=user_context,
                    profile=context_dict,
                    conversation_summary=conversation_summary,
                    version="v2"
                )
                # Show first 1000 chars of system prompt
                prompt_preview = system_prompt[:1000] + "..." if len(system_prompt) > 1000 else system_prompt
                log_debug(f"\n🤖 SYSTEM PROMPT (first 1000 chars):\n{prompt_preview}")
                log_debug(f"\n📝 Full prompt length: {len(system_prompt)} characters")

            # Send start event with conversation_id
            yield f"data: {json.dumps({'type': 'start', 'conversation_id': str(conversation_id)})}\n\n"

            # Use astream_events for TRUE token-by-token streaming
            full_response = ""

            async for event in agent.astream_events(
                {
                    "input": request.message,
                    "chat_history": chat_history
                },
                version="v2"
            ):
                kind = event["event"]

                # Stream LLM tokens as they're generated
                if kind == "on_chat_model_stream":
                    content = event["data"]["chunk"].content
                    if content:
                        # Accumulate full response
                        full_response += content

                        # Send cumulative content for smooth display
                        yield f"data: {json.dumps({'type': 'token', 'content': full_response})}\n\n"

            # Save assistant response to database AFTER streaming complete
            assistant_message = Message(
                conversation_id=conversation_id,
                role="assistant",
                content=full_response.strip()
            )
            db.add(assistant_message)

            # Auto-generate conversation title from first user message (if no title yet)
            if not conversation_has_title and full_response:
                # Re-query conversation to update title in current session
                conv = db.query(Conversation).filter(Conversation.id == conversation_id).first()
                if conv:
                    conv.title = request.message.strip()[:50] + ("..." if len(request.message) > 50 else "")

            db.commit()

            # Debug: Show agent response and performance metrics
            if settings.is_debug_mode:
                elapsed_time = time.time() - start_time
                response_preview = full_response[:500] + "..." if len(full_response) > 500 else full_response
                log_debug(f"\n✅ AGENT RESPONSE (first 500 chars):\n{response_preview}")
                log_debug(f"\n📊 RESPONSE STATS:")
                log_debug(f"   - Length: {len(full_response)} characters")
                log_debug(f"   - Tokens (approx): {len(full_response.split())}")
                log_debug(f"   - Time taken: {elapsed_time:.2f}s")
                log_debug_header("END OF REQUEST")

            # Trigger summarization if threshold met (async, non-blocking)
            # This runs after response is sent to user
            conv = db.query(Conversation).filter(Conversation.id == conversation_id).first()
            if conv and summarization_service.should_summarize(conv, db):
                try:
                    # Summarize conversation asynchronously
                    await summarization_service.summarize_conversation(
                        conversation_id=str(conversation_id),
                        db=db
                    )
                except Exception as e:
                    # Log error but don't fail the request
                    print(f"Summarization error (non-blocking): {e}")

            # Send end event
            yield f"data: {json.dumps({'type': 'end'})}\n\n"

        except Exception as e:
            error_msg = str(e)
            print(f"Error in chat endpoint: {error_msg}")
            yield f"data: {json.dumps({'type': 'error', 'content': f'Error: {error_msg}'})}\n\n"

    return StreamingResponse(
        generate(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no"  # Disable buffering for nginx
        }
    )


@router.post("/message-simple", response_model=MessageResponse)
async def send_message_simple(
    request: MessageRequest,
    current_user: User = Depends(get_current_user)
):
    """
    Non-streaming version for testing/debugging.
    Returns complete response in one go.

    Args:
        request: Message request
        current_user: Authenticated user

    Returns:
        Complete agent response
    """
    if not request.message or not request.message.strip():
        raise HTTPException(status_code=400, detail="Message cannot be empty")

    try:
        # Create agent
        agent = create_student_counselor_agent()

        # Get response
        result = agent.invoke({
            "input": request.message,
            "chat_history": []
        })

        output = result.get("output", "No response generated")

        return MessageResponse(response=output)

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error: {str(e)}")
