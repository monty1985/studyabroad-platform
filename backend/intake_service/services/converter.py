"""
Converter service for intake wizard

Converts completed IntakeSession to UserProfile model.
Maps all fields from the 10-stage wizard to the existing user profile structure.
"""

from sqlalchemy.orm import Session
from uuid import UUID
from datetime import datetime

from intake_service.models import IntakeSession
from app.models.user import UserProfile


def convert_intake_to_profile(
    session: IntakeSession,
    db: Session,
    user_id: UUID
) -> UserProfile:
    """
    Convert completed intake session to UserProfile.

    Maps all collected data from the 10-stage wizard payload
    to the UserProfile model fields. Creates new profile if doesn't exist,
    or updates existing profile.

    Args:
        session: Completed IntakeSession
        db: Database session
        user_id: User ID

    Returns:
        Created or updated UserProfile
    """
    payload = session.payload

    # Check if profile exists
    profile = db.query(UserProfile).filter(UserProfile.user_id == user_id).first()

    # Prepare profile data from intake payload
    profile_data = _map_payload_to_profile(payload, session.intent, session.scores)

    if profile:
        # Update existing profile
        for field, value in profile_data.items():
            if value is not None:  # Only update non-None values
                setattr(profile, field, value)
    else:
        # Create new profile
        profile = UserProfile(user_id=user_id, **profile_data)
        db.add(profile)

    db.commit()
    db.refresh(profile)

    return profile


def _map_payload_to_profile(payload: dict, intent: str, scores: dict) -> dict:
    """
    Map intake payload to UserProfile fields.

    Args:
        payload: IntakeSession payload
        intent: User's intent (explore/prepare/apply)
        scores: Calculated scores

    Returns:
        Dictionary of UserProfile fields
    """
    # Derive journey_phase from intent and readiness score
    journey_phase = _derive_journey_phase(intent, scores.get('readiness', 0))

    return {
        # Personal Information (from payload or existing)
        'date_of_birth': _parse_date(payload.get('date_of_birth')),
        'current_city': payload.get('current_city'),
        'current_state': payload.get('current_state'),
        'current_country': payload.get('current_country', 'India'),

        # 10th Grade
        'tenth_board': payload.get('tenth_board'),
        'tenth_year': payload.get('tenth_year'),
        'tenth_percentage': payload.get('tenth_percentage'),

        # 12th Grade
        'twelfth_board': payload.get('twelfth_board'),
        'twelfth_stream': payload.get('twelfth_stream'),
        'twelfth_year': payload.get('twelfth_year'),
        'twelfth_percentage': payload.get('twelfth_percentage'),

        # Undergraduate
        'ug_degree': payload.get('ug_degree'),
        'ug_specialization': payload.get('ug_specialization'),
        'ug_university': payload.get('ug_university'),
        'ug_year_of_completion': payload.get('ug_year_of_completion'),
        'ug_gpa': payload.get('ug_gpa'),
        'ug_backlogs': payload.get('ug_backlogs'),
        'ug_gap_years': payload.get('ug_gap_years'),

        # Postgraduate
        'pg_degree': payload.get('pg_degree'),
        'pg_specialization': payload.get('pg_specialization'),
        'pg_university': payload.get('pg_university'),
        'pg_year_of_completion': payload.get('pg_year_of_completion'),
        'pg_gpa': payload.get('pg_gpa'),

        # IELTS
        'ielts_overall': payload.get('ielts_overall'),
        'ielts_listening': payload.get('ielts_listening'),
        'ielts_reading': payload.get('ielts_reading'),
        'ielts_writing': payload.get('ielts_writing'),
        'ielts_speaking': payload.get('ielts_speaking'),
        'ielts_test_date': _parse_date(payload.get('ielts_test_date')),

        # TOEFL
        'toefl_total': payload.get('toefl_total'),
        'toefl_reading': payload.get('toefl_reading'),
        'toefl_listening': payload.get('toefl_listening'),
        'toefl_speaking': payload.get('toefl_speaking'),
        'toefl_writing': payload.get('toefl_writing'),
        'toefl_test_date': _parse_date(payload.get('toefl_test_date')),

        # PTE
        'pte_overall': payload.get('pte_overall'),
        'pte_test_date': _parse_date(payload.get('pte_test_date')),

        # GRE
        'gre_verbal': payload.get('gre_verbal'),
        'gre_quant': payload.get('gre_quant'),
        'gre_awa': payload.get('gre_awa'),
        'gre_total': payload.get('gre_total'),
        'gre_test_date': _parse_date(payload.get('gre_test_date')),

        # GMAT
        'gmat_total': payload.get('gmat_total'),
        'gmat_test_date': _parse_date(payload.get('gmat_test_date')),

        # Work Experience
        'is_working': payload.get('is_working', False),
        'company_name': payload.get('company_name'),
        'job_title': payload.get('job_title'),
        'work_start_date': _parse_date(payload.get('work_start_date')),
        'work_end_date': _parse_date(payload.get('work_end_date')),
        'work_years': payload.get('work_years'),
        'work_relevant': payload.get('work_relevant'),

        # Study Abroad Goals
        'target_countries': payload.get('target_countries', []),
        'target_degree_level': payload.get('target_degree_level'),
        'target_programs': payload.get('target_programs', []),
        'preferred_intake': payload.get('preferred_intake'),
        'journey_phase': journey_phase,

        # Financial Planning
        'budget_min': payload.get('budget_min'),
        'budget_max': payload.get('budget_max'),
        'scholarship_interest': payload.get('scholarship_interest'),
        'loan_required': payload.get('loan_required'),
    }


def _derive_journey_phase(intent: str, readiness: float) -> str:
    """
    Derive journey_phase from intent and readiness score.

    Mapping:
    - explore → "Just Exploring"
    - prepare + low readiness (<40) → "Preparing"
    - prepare + medium readiness (40-70) → "Preparing" (advanced)
    - prepare + high readiness (>70) → "Applying"
    - apply + readiness <90 → "Applying"
    - apply + readiness >=90 → "Admitted" (or ready to apply)

    Args:
        intent: User's stated intent
        readiness: Readiness score (0-100)

    Returns:
        Journey phase string
    """
    if intent == 'explore':
        return 'Just Exploring'
    elif intent == 'prepare':
        if readiness < 60:
            return 'Preparing'
        else:
            return 'Applying'  # Ready to start applications
    else:  # apply
        if readiness < 90:
            return 'Applying'
        else:
            return 'Admitted'  # High readiness suggests admits received

    return 'Just Exploring'  # Default


def _parse_date(date_value):
    """
    Parse date from various formats.

    Accepts:
    - datetime.date object
    - datetime.datetime object
    - ISO format string (YYYY-MM-DD)
    - None

    Args:
        date_value: Date in various formats

    Returns:
        datetime.date or None
    """
    if date_value is None:
        return None

    # Already a date object
    if hasattr(date_value, 'date') and callable(date_value.date):
        return date_value.date()

    if hasattr(date_value, 'year'):
        return date_value

    # Try parsing string
    if isinstance(date_value, str):
        try:
            return datetime.fromisoformat(date_value).date()
        except (ValueError, AttributeError):
            return None

    return None
