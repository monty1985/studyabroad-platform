"""
Profile API Routes
CRUD operations for user profiles
"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.deps import get_db, get_current_user
from app.models.user import User, UserProfile
from app.schemas.profile import ProfileCreate, ProfileUpdate, ProfileResponse, ProfileCompletion
from app.utils.profile_completion import calculate_profile_completion, get_completion_summary


router = APIRouter()


@router.get("/", response_model=ProfileResponse, summary="Get current user's profile")
def get_profile(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Get the profile of the current authenticated user.

    Returns:
        ProfileResponse: User's profile with all fields
    """
    # Get or create profile
    profile = db.query(UserProfile).filter(UserProfile.user_id == current_user.id).first()

    if not profile:
        # Create empty profile if doesn't exist
        profile = UserProfile(user_id=current_user.id)
        db.add(profile)
        db.commit()
        db.refresh(profile)

    return profile


@router.put("/", response_model=ProfileResponse, summary="Update user profile")
def update_profile(
    profile_data: ProfileUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Update the current user's profile.

    Supports partial updates - only provided fields will be updated.

    Args:
        profile_data: ProfileUpdate schema with fields to update

    Returns:
        ProfileResponse: Updated profile
    """
    # Get or create profile
    profile = db.query(UserProfile).filter(UserProfile.user_id == current_user.id).first()

    if not profile:
        # Create new profile
        profile = UserProfile(user_id=current_user.id)
        db.add(profile)

    # Update fields (only non-None values from request)
    update_data = profile_data.model_dump(exclude_unset=True)

    for field, value in update_data.items():
        setattr(profile, field, value)

    # Calculate and update completion percentage
    completion_percentage, _ = calculate_profile_completion(profile)
    profile.profile_completion_percentage = completion_percentage

    db.commit()
    db.refresh(profile)

    return profile


@router.get("/completion", response_model=ProfileCompletion, summary="Get profile completion status")
def get_profile_completion(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Get detailed profile completion status.

    Returns:
        ProfileCompletion: Completion percentage, missing fields, and recommendations
    """
    # Get profile
    profile = db.query(UserProfile).filter(UserProfile.user_id == current_user.id).first()

    if not profile:
        # Create empty profile if doesn't exist
        profile = UserProfile(user_id=current_user.id)
        db.add(profile)
        db.commit()
        db.refresh(profile)

    # Calculate completion
    completion_percentage, details = calculate_profile_completion(profile)

    return ProfileCompletion(
        completion_percentage=completion_percentage,
        missing_required_fields=details["missing_required_fields"],
        missing_optional_fields=details["missing_optional_fields"],
        filled_fields_count=details["filled_fields_count"],
        total_fields_count=details["total_fields_count"]
    )


@router.delete("/", status_code=status.HTTP_204_NO_CONTENT, summary="Delete user profile")
def delete_profile(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Delete the current user's profile.

    Note: This does not delete the user account, only the profile data.
    """
    profile = db.query(UserProfile).filter(UserProfile.user_id == current_user.id).first()

    if profile:
        db.delete(profile)
        db.commit()

    return None
