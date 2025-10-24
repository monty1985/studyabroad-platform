"""
AI Onboarding Agent for StudyAbroad.com
Conversational profile collection through natural dialogue using LangChain ReAct framework
"""

from langchain.agents import create_tool_calling_agent, AgentExecutor
from langchain.chat_models import init_chat_model
from langchain.tools import tool
from langchain_core.prompts import ChatPromptTemplate, MessagesPlaceholder
from typing import Optional, Dict

from .prompts import ONBOARDING_AGENT_PROMPT
from .tools import (
    get_profile_status,
    collect_field,
    get_collected_data,
    validate_and_suggest,
    get_or_create_state
)


def create_onboarding_agent(
    user_id: str,
    existing_profile: Optional[Dict] = None
):
    """
    Create and return the onboarding agent with tool-calling capability.

    The agent acts as "Maya", a friendly AI assistant that collects complete
    profile information through natural conversation. It uses tools to:
    - Check profile status (what's already collected)
    - Validate user inputs
    - Collect and store field values
    - Review all collected data

    Args:
        user_id: Unique identifier for the user (for state management)
        existing_profile: Optional dict of existing profile data (to skip already-filled fields)

    Returns:
        AgentExecutor configured with GPT-4o-mini and onboarding tools
    """
    # Initialize state with existing profile if provided
    state = get_or_create_state(user_id, existing_profile)

    # Create prompt template with system prompt from prompts.py
    agent_prompt = ChatPromptTemplate.from_messages([
        ("system", ONBOARDING_AGENT_PROMPT),
        MessagesPlaceholder("chat_history", optional=True),
        ("human", "{input}"),
        MessagesPlaceholder("agent_scratchpad")
    ])

    # Initialize OpenAI model
    model = init_chat_model(
        "openai:gpt-4o-mini",  # Cost-efficient model for onboarding
        temperature=0.7,  # Warm and conversational
        max_tokens=800  # Shorter responses for one-question-at-a-time flow
    )

    # Create simplified tools that call the original functions with user_id
    # We'll create wrapper functions that include the user_id
    @tool
    def get_profile_status_for_user() -> str:
        """Check the current profile completion status."""
        return get_profile_status.func(user_id=user_id)

    @tool
    def collect_field_for_user(field_name: str, value: str) -> str:
        """Validate and store a single profile field."""
        return collect_field.func(user_id=user_id, field_name=field_name, value=value)

    @tool
    def get_collected_data_for_user() -> str:
        """Retrieve all collected profile data for review."""
        return get_collected_data.func(user_id=user_id)

    tools = [
        get_profile_status_for_user,
        collect_field_for_user,
        get_collected_data_for_user,
        validate_and_suggest
    ]

    # Create the tool-calling agent
    agent = create_tool_calling_agent(
        llm=model,
        tools=tools,
        prompt=agent_prompt
    )

    # Create AgentExecutor
    agent_executor = AgentExecutor(
        agent=agent,
        tools=tools,
        verbose=False,  # Clean user experience
        handle_parsing_errors=True,
        return_intermediate_steps=True  # For debugging if needed
    )

    return agent_executor


def get_onboarding_completion_data(user_id: str) -> Dict:
    """
    Get all collected onboarding data for API submission.

    Call this after onboarding is complete to get data for profile API.

    Args:
        user_id: User identifier

    Returns:
        Dictionary of all collected profile fields ready for API submission
    """
    state = get_or_create_state(user_id)
    return state.get_all_data()


def reset_onboarding_state(user_id: str):
    """
    Reset onboarding state for a user.

    Use this if user wants to start over.

    Args:
        user_id: User identifier
    """
    from .tools import _onboarding_states
    if user_id in _onboarding_states:
        del _onboarding_states[user_id]


if __name__ == "__main__":
    # Simple test
    print("Creating Onboarding Agent...")
    print("=" * 80)

    # Test agent creation
    test_user_id = "test_user_123"
    agent = create_onboarding_agent(user_id=test_user_id)

    # Test 1: Initial greeting
    print("\nTEST 1: Initial greeting")
    print("-" * 80)
    result = agent.invoke({
        "input": "Hi"
    })
    print(result["output"])

    # Test 2: Provide date of birth
    print("\nTEST 2: Provide date of birth")
    print("-" * 80)
    result = agent.invoke({
        "input": "1999-05-15",
        "chat_history": []
    })
    print(result["output"])

    # Test 3: Get collected data
    print("\nTEST 3: Check collected data")
    print("-" * 80)
    collected = get_onboarding_completion_data(test_user_id)
    print(f"Collected data: {collected}")
