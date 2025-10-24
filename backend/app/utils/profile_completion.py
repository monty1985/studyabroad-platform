"""
Profile Completion Calculator
Calculates profile completion percentage based on filled fields
"""
from typing import Dict, List, Tuple
from app.models.user import UserProfile


# ===== FIELD DEFINITIONS =====

# Required fields (40% weight) - Essential for basic profile
REQUIRED_FIELDS = [
    # Basic Info (10%)
    "date_of_birth",
    "current_city",
    "current_country",

    # Education (15%) - At least undergraduate
    "ug_degree",
    "ug_specialization",
    "ug_university",
    "ug_year_of_completion",
    "ug_gpa",

    # Test Scores (10%) - At least one English test
    # Will check if at least one of (IELTS or TOEFL or PTE) is filled

    # Preferences (5%)
    "target_countries",
    "target_degree_level",
]

# Optional but important fields (60% weight)
OPTIONAL_FIELDS = [
    # 10th & 12th (5%)
    "tenth_board",
    "tenth_year",
    "tenth_percentage",
    "twelfth_board",
    "twelfth_stream",
    "twelfth_year",
    "twelfth_percentage",

    # UG additional (3%)
    "ug_backlogs",
    "ug_gap_years",

    # Postgraduate (5% - if applicable)
    "pg_degree",
    "pg_specialization",
    "pg_university",
    "pg_year_of_completion",
    "pg_gpa",

    # Detailed test scores (15%)
    # IELTS components
    "ielts_listening",
    "ielts_reading",
    "ielts_writing",
    "ielts_speaking",
    "ielts_test_date",
    # TOEFL components
    "toefl_reading",
    "toefl_listening",
    "toefl_speaking",
    "toefl_writing",
    "toefl_test_date",
    # GRE (if applicable)
    "gre_verbal",
    "gre_quant",
    "gre_awa",
    "gre_test_date",
    # Other tests
    "pte_overall",
    "pte_test_date",
    "gmat_total",
    "gmat_test_date",

    # Work Experience (10%)
    "is_working",
    "company_name",
    "job_title",
    "work_start_date",
    "work_years",
    "work_relevant",

    # Preferences detailed (12%)
    "target_programs",
    "preferred_intake",
    "budget_min",
    "budget_max",
    "scholarship_interest",
    "loan_required",
]


def is_field_filled(value) -> bool:
    """
    Check if a field is filled (not None, not empty list, not 0 for non-numeric fields)
    """
    if value is None:
        return False
    if isinstance(value, list) and len(value) == 0:
        return False
    if isinstance(value, str) and value.strip() == "":
        return False
    return True


def check_english_test_filled(profile: UserProfile) -> bool:
    """
    Check if at least one English test (IELTS, TOEFL, or PTE) is filled
    """
    has_ielts = is_field_filled(profile.ielts_overall)
    has_toefl = is_field_filled(profile.toefl_total)
    has_pte = is_field_filled(profile.pte_overall)

    return has_ielts or has_toefl or has_pte


def calculate_profile_completion(profile: UserProfile) -> Tuple[int, Dict[str, any]]:
    """
    Calculate profile completion percentage and return missing fields.

    Returns:
        Tuple of (completion_percentage: int, details: dict)

    Details dict contains:
        - missing_required_fields: List[str]
        - missing_optional_fields: List[str]
        - filled_fields_count: int
        - total_fields_count: int
    """

    # Track filled and missing fields
    filled_required = []
    missing_required = []
    filled_optional = []
    missing_optional = []

    # Check required fields
    for field in REQUIRED_FIELDS:
        value = getattr(profile, field, None)
        if is_field_filled(value):
            filled_required.append(field)
        else:
            missing_required.append(field)

    # Check English test separately (at least one required)
    if check_english_test_filled(profile):
        filled_required.append("english_test")
    else:
        missing_required.append("english_test")

    # Check optional fields
    for field in OPTIONAL_FIELDS:
        value = getattr(profile, field, None)
        if is_field_filled(value):
            filled_optional.append(field)
        else:
            missing_optional.append(field)

    # Calculate percentages
    # Required fields: 40% weight
    required_count = len(REQUIRED_FIELDS) + 1  # +1 for English test
    required_filled = len(filled_required)
    required_percentage = (required_filled / required_count) * 40 if required_count > 0 else 0

    # Optional fields: 60% weight
    optional_count = len(OPTIONAL_FIELDS)
    optional_filled = len(filled_optional)
    optional_percentage = (optional_filled / optional_count) * 60 if optional_count > 0 else 0

    # Total percentage
    total_percentage = int(required_percentage + optional_percentage)

    # Prepare details
    details = {
        "missing_required_fields": missing_required,
        "missing_optional_fields": missing_optional,
        "filled_fields_count": required_filled + optional_filled,
        "total_fields_count": required_count + optional_count,
        "required_filled": required_filled,
        "required_total": required_count,
        "optional_filled": optional_filled,
        "optional_total": optional_count,
    }

    return total_percentage, details


def get_completion_summary(profile: UserProfile) -> Dict[str, any]:
    """
    Get a human-readable summary of profile completion.

    Returns:
        Dict with completion percentage and guidance on what to fill next
    """
    percentage, details = calculate_profile_completion(profile)

    # Determine next steps based on completion
    if percentage < 40:
        next_steps = "Complete required fields: basic info, education, test scores, and preferences"
    elif percentage < 70:
        next_steps = "Add optional details: detailed test scores, work experience, and preferences"
    elif percentage < 90:
        next_steps = "Fill remaining optional fields for a complete profile"
    else:
        next_steps = "Profile is nearly complete! Great job!"

    return {
        "completion_percentage": percentage,
        "next_steps": next_steps,
        **details
    }
