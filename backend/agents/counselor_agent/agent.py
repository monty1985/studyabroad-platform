"""
Simple Student Counselor Agent using LangChain ReAct Framework
A ReAct agent that provides college counseling guidance with search capabilities

FEATURES:
- Memory: Stores user profiles and conversation history
- RAG: Retrieves from curated knowledge base (essays, FAFSA, career paths, study skills, international guides)
- Web Search: Real-time information from the internet
- Multi-persona: Supports US domestic and international students
"""

from langchain.agents import create_tool_calling_agent, AgentExecutor
from langchain.chat_models import init_chat_model
from langchain.tools import tool
from langchain_core.prompts import ChatPromptTemplate, MessagesPlaceholder
from langchain_openai import OpenAIEmbeddings
from langchain_chroma import Chroma
from ddgs import DDGS
import os
import time
from dotenv import load_dotenv
from .prompts import PromptManager

# Load environment variables
load_dotenv()

# Initialize RAG components (lazy-loaded)
_vectorstore = None
CHROMA_DB_DIR = "chroma_db"


@tool
def search_web(query: str) -> str:
    """Search the web for information about colleges, programs, careers, or student resources.

    Uses DuckDuckGo with retry logic and fallback strategies.

    Args:
        query: The search query to look up

    Returns:
        String containing search results with titles and descriptions,
        or an error message if search fails after retries
    """
    max_retries = 3
    retry_delay = 2  # seconds

    for attempt in range(max_retries):
        try:
            # Use DuckDuckGo with a timeout
            results = DDGS().text(
                query,
                max_results=5
            )

            # Convert generator to list
            results_list = list(results)

            if not results_list:
                # If no results, try a simpler query on last attempt
                if attempt == max_retries - 1:
                    # Try without year/date specifications
                    simple_query = query.replace("2024", "").replace("2025", "").strip()
                    if simple_query != query:
                        results_list = list(DDGS().text(
                            simple_query,
                            max_results=5
                        ))

                if not results_list:
                    return f"No results found after {max_retries} attempts. You can still provide guidance based on your knowledge."

            # Format results nicely
            formatted_results = []
            for i, result in enumerate(results_list, 1):
                formatted_results.append(
                    f"{i}. {result['title']}\n"
                    f"   {result['body']}\n"
                    f"   URL: {result['href']}"
                )

            return "\n\n".join(formatted_results)

        except Exception as e:
            # If this isn't the last attempt, wait and retry
            if attempt < max_retries - 1:
                time.sleep(retry_delay * (attempt + 1))  # Exponential backoff
                continue
            else:
                # Last attempt failed
                return f"Search temporarily unavailable after {max_retries} attempts. Error: {str(e)[:100]}. Please provide guidance based on your knowledge."

    return "Search failed. Please provide guidance based on your knowledge."


def get_vectorstore():
    """Lazy-load the vectorstore to avoid loading on import."""
    global _vectorstore
    if _vectorstore is None:
        # Check if chroma_db exists
        if not os.path.exists(CHROMA_DB_DIR):
            return None

        embeddings = OpenAIEmbeddings(model="text-embedding-3-small")
        _vectorstore = Chroma(
            persist_directory=CHROMA_DB_DIR,
            embedding_function=embeddings,
            collection_name="student_counselor_kb"
        )
    return _vectorstore


@tool
def search_knowledge_base(query: str) -> str:
    """Search the counselor's comprehensive knowledge base.

    Contains curated, detailed guidance for both US domestic and international students.

    📚 Knowledge Base Contents:

    **US Domestic Students**:
    - College Essay Writing (5000 words): Complete structure, hooks, "show don't tell"
      techniques, common mistakes, essay types (personal statement, supplemental, "Why This College")
    - FAFSA Complete Guide (4500 words): Step-by-step application, timeline, documents,
      FSA ID, types of federal aid, renewal process
    - Computer Science Career Paths (5000 words): 7 career tracks, skills, salaries,
      job outlook, education requirements
    - Time Management & Study Skills (5000 words): Evidence-based methods (spaced
      repetition, active recall), Pomodoro, exam strategies, stress management
    - Application Timeline (3500 words): Month-by-month checklist, application types
      (ED, EA, RD), deadlines, common mistakes

    **International Students (Indian → US Masters)**:
    - US Masters Admissions: Complete requirements, GPA conversions, timeline, university
      selection strategy, competitive profiles
    - F-1 Visa Process: Documentation, DS-160, SEVIS, visa interview preparation,
      common questions, approval factors
    - GRE Preparation: Study strategies, score expectations, section breakdown, resources
    - TOEFL/IELTS Preparation: Test format, scoring, preparation timeline, tips
    - Financial Aid & Assistantships: TA/RA positions, tuition waivers, funding strategies
    - Scholarships for Indian Students: University-specific and external scholarships
    - Indian Education Loans: Bank options (SBI, HDFC, Axis), NBFC loans, collateral
      requirements, interest rates, application process
    - SOP and LOR Writing: Structure, what to include, common mistakes, examples
    - Application Timeline: Month-by-month planning for Fall/Spring intakes
    - OPT/CPT Work Authorization: Post-graduation options, STEM OPT extension

    This knowledge base contains structured, comprehensive content that's particularly
    useful for understanding processes, getting "how to" guidance, and learning about
    systems (FAFSA, visas, applications, loans, etc.).

    For current information like 2025 deadlines, specific college requirements, or recent
    policy changes, the web search tool is more appropriate.

    Args:
        query: The question or topic to search for

    Returns:
        Relevant information from the knowledge base with source attribution
    """
    vectorstore = get_vectorstore()

    if vectorstore is None:
        return "Knowledge base not available. Please use search_web for current information or I can provide guidance based on my training."

    try:
        # Search for relevant chunks (top 4 for good coverage)
        results = vectorstore.similarity_search(query, k=4)

        if not results:
            return "No relevant information found in knowledge base. I can still help based on my general knowledge."

        # Combine the results into a coherent response
        combined_content = "\n\n".join([doc.page_content for doc in results])

        # Return with source attribution
        sources = set([doc.metadata.get('source', 'unknown') for doc in results])
        source_info = f"\n\n[Source: Knowledge Base - {', '.join(sources)}]"

        return combined_content + source_info

    except Exception as e:
        return f"Error accessing knowledge base: {str(e)[:100]}. I can still provide guidance based on my training."


def create_student_counselor_agent(
    user_context: str = None,
    user_profile: dict = None,
    conversation_summary: str = None,
    version: str = "v2"
):
    """
    Create and return the student counselor agent with tool-calling (ReAct framework).

    Dynamically selects appropriate persona (US domestic vs International) based on profile.

    Args:
        user_context: Optional context about the student (from memory system)
                     Example: "Student: Sarah, Grade: 12, SAT: 1450, Interests: CS, AI"
        user_profile: Optional user profile dictionary for persona detection
        conversation_summary: Optional summary of previous conversation (for long conversations)
        version: Prompt version to use ("v1" or "v2", default "v2" for context-aware)

    Returns:
        AgentExecutor configured with OpenAI model and tools
    """
    # Use PromptManager to get appropriate system prompt based on student type
    system_prompt = PromptManager.get_system_prompt(
        user_context=user_context,
        profile=user_profile,
        conversation_summary=conversation_summary,
        version=version
    )

    # Create prompt template
    agent_prompt = ChatPromptTemplate.from_messages([
        ("system", system_prompt),
        MessagesPlaceholder("chat_history", optional=True),
        ("human", "{input}"),
        MessagesPlaceholder("agent_scratchpad")
    ])

    # Initialize OpenAI model using init_chat_model
    model = init_chat_model(
        "openai:gpt-4o-mini",  # Using gpt-4o-mini for cost efficiency
        temperature=0.5,  # Lower temperature for more consistent tool usage (was 0.7)
        max_tokens=1500
    )

    # Create list of tools
    tools = [search_knowledge_base, search_web]

    # Create the tool-calling agent
    # This uses OpenAI's function calling which implements ReAct internally
    agent = create_tool_calling_agent(
        llm=model,
        tools=tools,
        prompt=agent_prompt
    )

    # Create AgentExecutor to run the agent
    agent_executor = AgentExecutor(
        agent=agent,
        tools=tools,
        verbose=False,  # Disable verbose output for cleaner user experience
        handle_parsing_errors=True,
        return_intermediate_steps=True  # Return the reasoning steps for custom formatting
    )

    return agent_executor


if __name__ == "__main__":
    # Simple test
    print("Creating Student Counselor Agent...")

    # Test WITHOUT user context
    print("\n" + "="*80)
    print("TEST 1: No user context")
    print("="*80)
    agent = create_student_counselor_agent()

    result = agent.invoke({
        "input": "I'm interested in studying computer science. What should I know?"
    })
    print(result["output"])

    # Test WITH user context
    print("\n" + "="*80)
    print("TEST 2: With user context")
    print("="*80)

    sample_context = """Student: Sarah Martinez
Grade: 12 (High School)
SAT Score: 1450
Interests: Computer Science, AI, Robotics
Goals: Get into a top CS program and study machine learning
Previous sessions: 2"""

    agent_with_context = create_student_counselor_agent(user_context=sample_context)

    result = agent_with_context.invoke({
        "input": "What colleges should I apply to?"
    })

    print(result["output"])
