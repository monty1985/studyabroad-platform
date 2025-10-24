"""
FastAPI routes for intake service

Endpoints for managing intake sessions, tasks, and scores.
"""

from fastapi import APIRouter, HTTPException, Depends, status
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime
import sys
import os

# Add backend directory to path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from app.api.deps import get_current_user, get_db
from app.models.user import User, UserProfile
from intake_service.models import IntakeSession, IntakeTask
from intake_service.schemas import (
    IntakeSessionCreate,
    IntakeSessionUpdate,
    IntakeSessionResponse,
    IntakeTaskResponse,
    ScoresResponse,
    IntakeSubmitRequest,
    IntakeSubmitResponse,
)


router = APIRouter()


# ============================================================================
# Session Management Endpoints
# ============================================================================

@router.post("/sessions", response_model=IntakeSessionResponse, status_code=status.HTTP_201_CREATED)
async def create_intake_session(
    session_data: IntakeSessionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Create new intake session for authenticated user.

    Initializes a new wizard session with actor (student/parent/both)
    and intent (explore/prepare/apply).

    Args:
        session_data: Actor and intent
        db: Database session
        current_user: Authenticated user

    Returns:
        Created IntakeSession with initial state
    """
    # Check if user already has an active (incomplete) session
    existing_session = db.query(IntakeSession).filter(
        IntakeSession.user_id == current_user.id,
        IntakeSession.completed_at.is_(None)
    ).first()

    if existing_session:
        # Return existing session instead of creating duplicate
        return existing_session

    # Create new session
    new_session = IntakeSession(
        user_id=current_user.id,
        actor=session_data.actor,
        intent=session_data.intent,
        stage_pointer=1,
        payload={},
        scores={"exposure": 0, "readiness": 0, "affordability": 0},
        flags={}
    )

    db.add(new_session)
    db.commit()
    db.refresh(new_session)

    return new_session


@router.get("/sessions/{session_id}", response_model=IntakeSessionResponse)
async def get_intake_session(
    session_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Get intake session by ID.

    Args:
        session_id: UUID of session
        db: Database session
        current_user: Authenticated user

    Returns:
        IntakeSession with all data

    Raises:
        404: Session not found or doesn't belong to user
    """
    session = db.query(IntakeSession).filter(
        IntakeSession.id == session_id,
        IntakeSession.user_id == current_user.id
    ).first()

    if not session:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Session not found"
        )

    return session


@router.patch("/sessions/{session_id}", response_model=IntakeSessionResponse)
async def update_intake_session(
    session_id: str,
    updates: IntakeSessionUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Update intake session (auto-save mechanism).

    Updates payload, stage pointer, scores, or flags.
    Automatically recalculates scores when payload changes.

    Args:
        session_id: UUID of session
        updates: Fields to update
        db: Database session
        current_user: Authenticated user

    Returns:
        Updated IntakeSession

    Raises:
        404: Session not found
        400: Invalid stage pointer
    """
    session = db.query(IntakeSession).filter(
        IntakeSession.id == session_id,
        IntakeSession.user_id == current_user.id
    ).first()

    if not session:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Session not found"
        )

    # Update fields
    if updates.payload is not None:
        session.payload.update(updates.payload)
        session.updated_at = datetime.utcnow()

        # Recalculate scores when payload changes
        from intake_service.services.scoring import (
            calculate_exposure_score,
            calculate_readiness_score,
            calculate_affordability_score
        )
        session.scores = {
            "exposure": calculate_exposure_score(session.payload),
            "readiness": calculate_readiness_score(session.payload, session.intent),
            "affordability": calculate_affordability_score(session.payload)
        }

        # Regenerate tasks based on updated payload
        from intake_service.services.tasks import generate_tasks
        # Delete existing tasks
        db.query(IntakeTask).filter(IntakeTask.session_id == session.id).delete()
        # Generate new tasks
        tasks = generate_tasks(session)
        for task in tasks:
            db.add(task)

    if updates.stage_pointer is not None:
        if updates.stage_pointer < 1 or updates.stage_pointer > 10:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Stage pointer must be between 1 and 10"
            )
        session.stage_pointer = updates.stage_pointer

    if updates.scores is not None:
        session.scores = updates.scores

    if updates.flags is not None:
        session.flags.update(updates.flags)

    db.commit()
    db.refresh(session)

    return session


@router.post("/sessions/{session_id}/submit", response_model=IntakeSubmitResponse)
async def submit_intake_session(
    session_id: str,
    submit_request: IntakeSubmitRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Submit completed intake session.

    Converts intake session to UserProfile and marks session as completed.
    This is the final step after user confirms all data in Stage 10.

    Args:
        session_id: UUID of session
        submit_request: Confirmation
        db: Database session
        current_user: Authenticated user

    Returns:
        Success message with profile ID and task count

    Raises:
        404: Session not found
        400: Session not confirmed or already completed
    """
    if not submit_request.confirm:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Session submission not confirmed"
        )

    session = db.query(IntakeSession).filter(
        IntakeSession.id == session_id,
        IntakeSession.user_id == current_user.id
    ).first()

    if not session:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Session not found"
        )

    if session.completed_at is not None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Session already completed"
        )

    # Convert intake session to UserProfile
    from intake_service.services.converter import convert_intake_to_profile

    profile = convert_intake_to_profile(session, db, current_user.id)

    # Mark session as completed
    session.completed_at = datetime.utcnow()
    db.commit()

    # Get task count
    task_count = db.query(IntakeTask).filter(IntakeTask.session_id == session.id).count()

    return {
        "message": "Profile saved successfully from intake wizard",
        "profile_id": current_user.id,
        "tasks_generated": task_count,
        "scores": {
            "exposure": session.scores.get("exposure", 0),
            "readiness": session.scores.get("readiness", 0),
            "affordability": session.scores.get("affordability", 0),
            "updated_at": session.updated_at or datetime.utcnow()
        }
    }


# ============================================================================
# Score Endpoints
# ============================================================================

@router.get("/sessions/{session_id}/scores", response_model=ScoresResponse)
async def get_session_scores(
    session_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Get calculated scores for session.

    Returns Exposure (0-10), Readiness (0-100), and Affordability (0-100) scores.

    Args:
        session_id: UUID of session
        db: Database session
        current_user: Authenticated user

    Returns:
        Score breakdown

    Raises:
        404: Session not found
    """
    session = db.query(IntakeSession).filter(
        IntakeSession.id == session_id,
        IntakeSession.user_id == current_user.id
    ).first()

    if not session:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Session not found"
        )

    return {
        "exposure": session.scores.get("exposure", 0),
        "readiness": session.scores.get("readiness", 0),
        "affordability": session.scores.get("affordability", 0),
        "updated_at": session.updated_at or datetime.utcnow()
    }


# ============================================================================
# Task Endpoints
# ============================================================================

@router.get("/sessions/{session_id}/tasks", response_model=List[IntakeTaskResponse])
async def get_session_tasks(
    session_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Get all tasks for session.

    Returns generated task list based on user profile.
    Tasks include passport application, test registration, document preparation, etc.

    Args:
        session_id: UUID of session
        db: Database session
        current_user: Authenticated user

    Returns:
        List of tasks with priorities and due dates

    Raises:
        404: Session not found
    """
    session = db.query(IntakeSession).filter(
        IntakeSession.id == session_id,
        IntakeSession.user_id == current_user.id
    ).first()

    if not session:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Session not found"
        )

    tasks = db.query(IntakeTask).filter(
        IntakeTask.session_id == session.id
    ).order_by(IntakeTask.due_date.asc()).all()

    return tasks
