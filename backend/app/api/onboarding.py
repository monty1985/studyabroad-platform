"""
Onboarding API endpoints
Conversational profile collection through AI agent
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

# Add backend directory to path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "../.."))

from agents.onboarding_agent.agent import (
    create_onboarding_agent,
    get_onboarding_completion_data,
    reset_onboarding_state
)
from app.api.deps import get_current_user, get_db
from app.models.user import User, UserProfile

router = APIRouter()


class OnboardingMessageRequest(BaseModel):
    """Request schema for onboarding message"""
    message: str


class OnboardingMessageResponse(BaseModel):
    """Response schema for onboarding message"""
    response: str


class SaveProfileRequest(BaseModel):
    """Request schema for saving collected profile data"""
    confirm: bool = True


@router.post("/chat")
async def onboarding_chat(
    request: OnboardingMessageRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Streaming chat endpoint for AI-powered onboarding.

    The agent collects profile information through natural conversation,
    asking one question at a time and validating inputs.

    Args:
        request: Message from user
        db: Database session
        current_user: Authenticated user

    Returns:
        StreamingResponse with Server-Sent Events (SSE)
    """
    if not request.message or not request.message.strip():
        raise HTTPException(status_code=400, detail="Message cannot be empty")

    # Get existing profile if any (to skip already-filled fields)
    profile = db.query(UserProfile).filter(UserProfile.user_id == current_user.id).first()
    existing_profile_data = None

    if profile:
        # Convert profile to dict for agent
        existing_profile_data = {
            "date_of_birth": str(profile.date_of_birth) if profile.date_of_birth else None,
            "current_city": profile.current_city,
            "current_state": profile.current_state,
            "current_country": profile.current_country,
            "tenth_board": profile.tenth_board,
            "tenth_year": profile.tenth_year,
            "tenth_percentage": profile.tenth_percentage,
            "twelfth_board": profile.twelfth_board,
            "twelfth_stream": profile.twelfth_stream,
            "twelfth_year": profile.twelfth_year,
            "twelfth_percentage": profile.twelfth_percentage,
            "ug_degree": profile.ug_degree,
            "ug_specialization": profile.ug_specialization,
            "ug_university": profile.ug_university,
            "ug_year_of_completion": profile.ug_year_of_completion,
            "ug_gpa": profile.ug_gpa,
            "ug_backlogs": profile.ug_backlogs,
            "ug_gap_years": profile.ug_gap_years,
            "pg_degree": profile.pg_degree,
            "pg_specialization": profile.pg_specialization,
            "pg_university": profile.pg_university,
            "pg_year_of_completion": profile.pg_year_of_completion,
            "pg_gpa": profile.pg_gpa,
            "ielts_overall": profile.ielts_overall,
            "ielts_listening": profile.ielts_listening,
            "ielts_reading": profile.ielts_reading,
            "ielts_writing": profile.ielts_writing,
            "ielts_speaking": profile.ielts_speaking,
            "ielts_test_date": str(profile.ielts_test_date) if profile.ielts_test_date else None,
            "toefl_total": profile.toefl_total,
            "toefl_reading": profile.toefl_reading,
            "toefl_listening": profile.toefl_listening,
            "toefl_speaking": profile.toefl_speaking,
            "toefl_writing": profile.toefl_writing,
            "toefl_test_date": str(profile.toefl_test_date) if profile.toefl_test_date else None,
            "pte_overall": profile.pte_overall,
            "pte_test_date": str(profile.pte_test_date) if profile.pte_test_date else None,
            "gre_verbal": profile.gre_verbal,
            "gre_quant": profile.gre_quant,
            "gre_awa": profile.gre_awa,
            "gre_total": profile.gre_total,
            "gre_test_date": str(profile.gre_test_date) if profile.gre_test_date else None,
            "gmat_total": profile.gmat_total,
            "gmat_test_date": str(profile.gmat_test_date) if profile.gmat_test_date else None,
            "is_working": profile.is_working,
            "company_name": profile.company_name,
            "job_title": profile.job_title,
            "work_start_date": str(profile.work_start_date) if profile.work_start_date else None,
            "work_end_date": str(profile.work_end_date) if profile.work_end_date else None,
            "work_years": profile.work_years,
            "work_relevant": profile.work_relevant,
            "target_countries": profile.target_countries,
            "target_degree_level": profile.target_degree_level,
            "target_programs": profile.target_programs,
            "preferred_intake": profile.preferred_intake,
            "budget_min": profile.budget_min,
            "budget_max": profile.budget_max,
            "scholarship_interest": profile.scholarship_interest,
            "loan_required": profile.loan_required,
            "journey_phase": profile.journey_phase
        }
        # Remove None values
        existing_profile_data = {k: v for k, v in existing_profile_data.items() if v is not None}

    async def generate():
        """Generator function for token-by-token streaming"""
        try:
            print(f"[ONBOARDING] Creating agent for user {current_user.id}")
            # Create onboarding agent with existing profile context
            agent = create_onboarding_agent(
                user_id=str(current_user.id),
                existing_profile=existing_profile_data
            )
            print(f"[ONBOARDING] Agent created successfully")

            # Send start event
            yield f"data: {json.dumps({'type': 'start'})}\n\n"

            # Stream agent response
            full_response = ""
            print(f"[ONBOARDING] Starting astream_events for message: {request.message}")

            async for event in agent.astream_events(
                {
                    "input": request.message,
                    "chat_history": []  # Onboarding is typically a fresh conversation
                },
                version="v2"
            ):
                kind = event["event"]
                print(f"[ONBOARDING] Event: {kind}")

                # Stream LLM tokens
                if kind == "on_chat_model_stream":
                    content = event["data"]["chunk"].content
                    if content:
                        full_response += content
                        yield f"data: {json.dumps({'type': 'token', 'content': full_response})}\n\n"

            print(f"[ONBOARDING] Streaming complete. Response length: {len(full_response)}")
            # Send end event
            yield f"data: {json.dumps({'type': 'end'})}\n\n"

        except Exception as e:
            error_msg = str(e)
            print(f"[ONBOARDING] ERROR: {error_msg}")
            import traceback
            traceback.print_exc()
            yield f"data: {json.dumps({'type': 'error', 'content': f'Error: {error_msg}'})}\n\n"

    return StreamingResponse(
        generate(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no"
        }
    )


@router.post("/save-profile")
async def save_onboarding_profile(
    request: SaveProfileRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Save collected onboarding data to user profile.

    Called after user confirms all collected information is correct.
    Creates or updates UserProfile with all collected fields.

    Args:
        request: Confirmation request
        db: Database session
        current_user: Authenticated user

    Returns:
        Success message with profile data
    """
    if not request.confirm:
        raise HTTPException(status_code=400, detail="Profile save not confirmed")

    # Get collected data from onboarding state
    collected_data = get_onboarding_completion_data(str(current_user.id))

    if not collected_data:
        raise HTTPException(status_code=400, detail="No onboarding data found. Please complete onboarding first.")

    # Check if profile exists
    profile = db.query(UserProfile).filter(UserProfile.user_id == current_user.id).first()

    if profile:
        # Update existing profile
        for field, value in collected_data.items():
            if hasattr(profile, field):
                setattr(profile, field, value)
    else:
        # Create new profile
        profile = UserProfile(user_id=current_user.id, **collected_data)
        db.add(profile)

    db.commit()
    db.refresh(profile)

    # Clear onboarding state after successful save
    reset_onboarding_state(str(current_user.id))

    return {
        "message": "Profile saved successfully!",
        "profile_completion": len(collected_data),
        "collected_fields": list(collected_data.keys())
    }


@router.get("/status")
async def onboarding_status(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Get current onboarding status for a user.

    Returns:
        - Whether profile exists
        - Completion percentage
        - Missing fields
    """
    profile = db.query(UserProfile).filter(UserProfile.user_id == current_user.id).first()

    if not profile:
        return {
            "profile_exists": False,
            "completion": 0,
            "message": "No profile found. Start onboarding to create your profile."
        }

    # Count filled fields
    from agents.onboarding_agent.tools import PROFILE_FIELDS

    filled_count = sum(1 for field in PROFILE_FIELDS if getattr(profile, field, None) is not None)
    total_count = len(PROFILE_FIELDS)
    completion = int((filled_count / total_count) * 100)

    return {
        "profile_exists": True,
        "completion": completion,
        "filled_fields": filled_count,
        "total_fields": total_count,
        "message": f"Profile is {completion}% complete ({filled_count}/{total_count} fields)"
    }


@router.post("/reset")
async def reset_onboarding(
    current_user: User = Depends(get_current_user)
):
    """
    Reset onboarding state for current user.

    Clears collected data in memory. Does not delete saved profile.
    Use this if user wants to restart onboarding conversation.

    Returns:
        Success message
    """
    reset_onboarding_state(str(current_user.id))

    return {
        "message": "Onboarding state reset successfully. You can start a fresh conversation."
    }
