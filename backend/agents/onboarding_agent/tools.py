"""
Onboarding Agent Tools
Provides tools for profile data collection, validation, and state management
"""

from langchain.tools import tool
from typing import Any, Dict, Optional, List
from datetime import datetime
from pydantic import BaseModel, Field
import re


class OnboardingState:
    """
    Manages state for onboarding conversation.
    Stores collected profile data during the conversation.
    """
    def __init__(self, user_id: str, existing_profile: Optional[Dict] = None):
        self.user_id = user_id
        self.collected_data: Dict[str, Any] = {}
        self.existing_profile = existing_profile or {}

    def set_field(self, field_name: str, value: Any) -> bool:
        """Store a field value"""
        self.collected_data[field_name] = value
        return True

    def get_field(self, field_name: str) -> Optional[Any]:
        """Get a collected or existing field value"""
        # Check collected data first, then existing profile
        return self.collected_data.get(field_name) or self.existing_profile.get(field_name)

    def get_all_data(self) -> Dict[str, Any]:
        """Get all collected data"""
        return self.collected_data

    def get_missing_fields(self) -> List[str]:
        """Get list of fields that haven't been collected yet"""
        all_fields = PROFILE_FIELDS
        missing = []

        for field in all_fields:
            if not self.get_field(field):
                missing.append(field)

        return missing

    def get_completion_percentage(self) -> int:
        """Calculate profile completion percentage"""
        total_fields = len(PROFILE_FIELDS)
        filled_fields = sum(1 for field in PROFILE_FIELDS if self.get_field(field))
        return int((filled_fields / total_fields) * 100)


# Define all UserProfile fields
PROFILE_FIELDS = [
    # Personal Information
    "date_of_birth",
    "current_city",
    "current_state",
    "current_country",

    # 10th Grade
    "tenth_board",
    "tenth_year",
    "tenth_percentage",

    # 12th Grade
    "twelfth_board",
    "twelfth_stream",
    "twelfth_year",
    "twelfth_percentage",

    # Undergraduate
    "ug_degree",
    "ug_specialization",
    "ug_university",
    "ug_year_of_completion",
    "ug_gpa",
    "ug_backlogs",
    "ug_gap_years",

    # Postgraduate (optional)
    "pg_degree",
    "pg_specialization",
    "pg_university",
    "pg_year_of_completion",
    "pg_gpa",

    # English Proficiency Tests
    "ielts_overall",
    "ielts_listening",
    "ielts_reading",
    "ielts_writing",
    "ielts_speaking",
    "ielts_test_date",
    "toefl_total",
    "toefl_reading",
    "toefl_listening",
    "toefl_speaking",
    "toefl_writing",
    "toefl_test_date",
    "pte_overall",
    "pte_test_date",

    # Graduate Admission Tests
    "gre_verbal",
    "gre_quant",
    "gre_awa",
    "gre_total",
    "gre_test_date",
    "gmat_total",
    "gmat_test_date",

    # Work Experience
    "is_working",
    "company_name",
    "job_title",
    "work_start_date",
    "work_end_date",
    "work_years",
    "work_relevant",

    # Study Abroad Goals
    "target_countries",
    "target_degree_level",
    "target_programs",
    "preferred_intake",

    # Financial Planning
    "budget_min",
    "budget_max",
    "scholarship_interest",
    "loan_required",

    # Journey Phase
    "journey_phase"
]


# Validation functions
def validate_date(date_str: str) -> tuple[bool, str]:
    """Validate date format (YYYY-MM-DD)"""
    try:
        datetime.strptime(date_str, "%Y-%m-%d")
        return True, "Valid date"
    except ValueError:
        return False, "Invalid date format. Please use YYYY-MM-DD format."


def validate_percentage(value: float) -> tuple[bool, str]:
    """Validate percentage (0-100)"""
    try:
        val = float(value)
        if 0 <= val <= 100:
            return True, "Valid percentage"
        return False, "Percentage must be between 0 and 100"
    except ValueError:
        return False, "Percentage must be a number"


def validate_year(year: int) -> tuple[bool, str]:
    """Validate year (reasonable range)"""
    try:
        yr = int(year)
        current_year = datetime.now().year
        if 1950 <= yr <= current_year + 5:  # Allow future years for expected completion
            return True, "Valid year"
        return False, f"Year must be between 1950 and {current_year + 5}"
    except ValueError:
        return False, "Year must be a number"


def validate_gpa(gpa: float, scale: str = "10") -> tuple[bool, str]:
    """Validate GPA based on scale"""
    try:
        val = float(gpa)
        if scale == "10":
            if 0 <= val <= 10:
                return True, "Valid GPA"
            return False, "GPA on 10-point scale must be between 0 and 10"
        elif scale == "4":
            if 0 <= val <= 4:
                return True, "Valid GPA"
            return False, "GPA on 4-point scale must be between 0 and 4"
        else:
            return False, "GPA scale must be '10' or '4'"
    except ValueError:
        return False, "GPA must be a number"


def validate_ielts_score(score: float) -> tuple[bool, str]:
    """Validate IELTS band score (0-9)"""
    try:
        val = float(score)
        if 0 <= val <= 9:
            return True, "Valid IELTS score"
        return False, "IELTS score must be between 0 and 9"
    except ValueError:
        return False, "IELTS score must be a number"


def validate_toefl_total(score: int) -> tuple[bool, str]:
    """Validate TOEFL total score (0-120)"""
    try:
        val = int(score)
        if 0 <= val <= 120:
            return True, "Valid TOEFL total score"
        return False, "TOEFL total score must be between 0 and 120"
    except ValueError:
        return False, "TOEFL score must be a number"


def validate_toefl_section(score: int) -> tuple[bool, str]:
    """Validate TOEFL section score (0-30)"""
    try:
        val = int(score)
        if 0 <= val <= 30:
            return True, "Valid TOEFL section score"
        return False, "TOEFL section score must be between 0 and 30"
    except ValueError:
        return False, "TOEFL section score must be a number"


def validate_pte_score(score: int) -> tuple[bool, str]:
    """Validate PTE overall score (10-90)"""
    try:
        val = int(score)
        if 10 <= val <= 90:
            return True, "Valid PTE score"
        return False, "PTE score must be between 10 and 90"
    except ValueError:
        return False, "PTE score must be a number"


def validate_gre_verbal_quant(score: int) -> tuple[bool, str]:
    """Validate GRE Verbal/Quant score (130-170)"""
    try:
        val = int(score)
        if 130 <= val <= 170:
            return True, "Valid GRE score"
        return False, "GRE Verbal/Quant score must be between 130 and 170"
    except ValueError:
        return False, "GRE score must be a number"


def validate_gre_awa(score: float) -> tuple[bool, str]:
    """Validate GRE AWA score (0-6)"""
    try:
        val = float(score)
        if 0 <= val <= 6:
            return True, "Valid GRE AWA score"
        return False, "GRE AWA score must be between 0 and 6"
    except ValueError:
        return False, "GRE AWA score must be a number"


def validate_gmat_total(score: int) -> tuple[bool, str]:
    """Validate GMAT total score (200-800)"""
    try:
        val = int(score)
        if 200 <= val <= 800:
            return True, "Valid GMAT score"
        return False, "GMAT score must be between 200 and 800"
    except ValueError:
        return False, "GMAT score must be a number"


def validate_budget(amount: int) -> tuple[bool, str]:
    """Validate budget amount (positive number)"""
    try:
        val = int(amount)
        if val > 0:
            return True, "Valid budget"
        return False, "Budget must be a positive number"
    except ValueError:
        return False, "Budget must be a number"


def validate_field(field_name: str, value: Any) -> tuple[bool, str]:
    """
    Master validation function that routes to appropriate validator

    Returns:
        (is_valid, message)
    """
    # Date fields
    if field_name in ["date_of_birth", "ielts_test_date", "toefl_test_date",
                      "pte_test_date", "gre_test_date", "gmat_test_date",
                      "work_start_date", "work_end_date"]:
        if value.lower() == "present":  # Allow "Present" for work_end_date
            return True, "Valid"
        return validate_date(value)

    # Percentage fields
    if field_name in ["tenth_percentage", "twelfth_percentage"]:
        return validate_percentage(value)

    # Year fields
    if field_name in ["tenth_year", "twelfth_year", "ug_year_of_completion", "pg_year_of_completion"]:
        return validate_year(value)

    # GPA fields (assume 10-point scale by default)
    if field_name in ["ug_gpa", "pg_gpa"]:
        # Could be enhanced to ask for scale if not obvious
        return validate_gpa(value, scale="10")

    # IELTS scores
    if field_name in ["ielts_overall", "ielts_listening", "ielts_reading",
                      "ielts_writing", "ielts_speaking"]:
        return validate_ielts_score(value)

    # TOEFL scores
    if field_name == "toefl_total":
        return validate_toefl_total(value)
    if field_name in ["toefl_reading", "toefl_listening", "toefl_speaking", "toefl_writing"]:
        return validate_toefl_section(value)

    # PTE score
    if field_name == "pte_overall":
        return validate_pte_score(value)

    # GRE scores
    if field_name in ["gre_verbal", "gre_quant"]:
        return validate_gre_verbal_quant(value)
    if field_name == "gre_awa":
        return validate_gre_awa(value)
    if field_name == "gre_total":
        # GRE total is sum of verbal + quant
        try:
            val = int(value)
            if 260 <= val <= 340:
                return True, "Valid GRE total"
            return False, "GRE total score must be between 260 and 340"
        except ValueError:
            return False, "GRE total must be a number"

    # GMAT score
    if field_name == "gmat_total":
        return validate_gmat_total(value)

    # Budget fields
    if field_name in ["budget_min", "budget_max"]:
        return validate_budget(value)

    # Backlogs (non-negative integer)
    if field_name == "ug_backlogs":
        try:
            val = int(value)
            if val >= 0:
                return True, "Valid"
            return False, "Backlogs must be 0 or positive"
        except ValueError:
            return False, "Backlogs must be a number"

    # Gap years (non-negative integer)
    if field_name == "ug_gap_years":
        try:
            val = int(value)
            if val >= 0:
                return True, "Valid"
            return False, "Gap years must be 0 or positive"
        except ValueError:
            return False, "Gap years must be a number"

    # Work years (non-negative number, can be decimal)
    if field_name == "work_years":
        try:
            val = float(value)
            if val >= 0:
                return True, "Valid"
            return False, "Work years must be 0 or positive"
        except ValueError:
            return False, "Work years must be a number"

    # Boolean fields
    if field_name in ["is_working", "work_relevant", "scholarship_interest", "loan_required"]:
        if isinstance(value, bool):
            return True, "Valid"
        # Try to parse string to boolean
        if str(value).lower() in ["yes", "true", "1", "no", "false", "0"]:
            return True, "Valid"
        return False, "Must be yes/no or true/false"

    # String fields - basic validation (non-empty)
    if field_name in ["current_city", "current_state", "current_country",
                      "tenth_board", "twelfth_board", "twelfth_stream",
                      "ug_degree", "ug_specialization", "ug_university",
                      "pg_degree", "pg_specialization", "pg_university",
                      "company_name", "job_title", "target_degree_level",
                      "preferred_intake", "journey_phase"]:
        if value and len(str(value).strip()) > 0:
            return True, "Valid"
        return False, "This field cannot be empty"

    # Array fields (target_countries, target_programs)
    if field_name in ["target_countries", "target_programs"]:
        # Accept comma-separated or array
        if isinstance(value, list) and len(value) > 0:
            return True, "Valid"
        if isinstance(value, str) and len(value.strip()) > 0:
            return True, "Valid"
        return False, "Please provide at least one option"

    # Default: accept any non-empty value
    if value is not None and str(value).strip():
        return True, "Valid"

    return False, "Value cannot be empty"


# Global state storage (in production, this would be Redis or similar)
_onboarding_states: Dict[str, OnboardingState] = {}


def get_or_create_state(user_id: str, existing_profile: Optional[Dict] = None) -> OnboardingState:
    """Get or create onboarding state for a user"""
    if user_id not in _onboarding_states:
        _onboarding_states[user_id] = OnboardingState(user_id, existing_profile)
    return _onboarding_states[user_id]


# LangChain Tools
@tool
def get_profile_status(user_id: str) -> str:
    """
    Check the current profile completion status for a user.

    Returns a formatted string showing:
    - Which fields have been collected
    - Which fields are still missing
    - Overall completion percentage

    Use this at the start of onboarding to see what information is already available
    and what still needs to be collected.

    Args:
        user_id: The user's unique identifier

    Returns:
        Formatted string with profile status
    """
    state = get_or_create_state(user_id)

    completion = state.get_completion_percentage()
    missing = state.get_missing_fields()
    collected = [field for field in PROFILE_FIELDS if state.get_field(field)]

    result = f"""PROFILE COMPLETION STATUS:

Completion: {completion}% ({len(collected)}/{len(PROFILE_FIELDS)} fields)

COLLECTED FIELDS ({len(collected)}):
{', '.join(collected) if collected else 'None'}

MISSING FIELDS ({len(missing)}):
{', '.join(missing) if missing else 'All fields collected!'}
"""

    return result


@tool
def collect_field(user_id: str, field_name: str, value: Any) -> str:
    """
    Validate and store a single profile field.

    This tool performs validation based on field type and stores the value if valid.
    Use this after receiving a user's answer to a question.

    Args:
        user_id: The user's unique identifier
        field_name: Name of the field to collect (e.g., "ug_gpa", "ielts_overall")
        value: The value provided by the user

    Returns:
        Success or error message with validation feedback
    """
    # Validate field exists
    if field_name not in PROFILE_FIELDS:
        return f"ERROR: '{field_name}' is not a valid profile field. Please use one of: {', '.join(PROFILE_FIELDS[:5])}..."

    # Validate the value
    is_valid, message = validate_field(field_name, value)

    if not is_valid:
        return f"VALIDATION ERROR for '{field_name}': {message}\nPlease ask the user to provide a valid value."

    # Store the field
    state = get_or_create_state(user_id)
    state.set_field(field_name, value)

    return f"✓ Successfully collected '{field_name}' = '{value}'\nValidation: {message}"


@tool
def get_collected_data(user_id: str) -> str:
    """
    Retrieve all collected profile data for review.

    Use this when:
    - User asks to review what they've provided
    - Ready to confirm all data before saving
    - Need to show summary of collected information

    Args:
        user_id: The user's unique identifier

    Returns:
        Formatted string with all collected data organized by section
    """
    state = get_or_create_state(user_id)
    collected = state.get_all_data()

    if not collected:
        return "No data collected yet. Start by asking the user for basic information."

    # Organize data by sections
    result = "COLLECTED PROFILE DATA:\n\n"

    # Personal Information
    personal = ["date_of_birth", "current_city", "current_state", "current_country"]
    personal_data = {k: v for k, v in collected.items() if k in personal}
    if personal_data:
        result += "📍 PERSONAL INFORMATION:\n"
        for key, value in personal_data.items():
            result += f"  • {key}: {value}\n"
        result += "\n"

    # Academic Background
    academic = ["tenth_board", "tenth_year", "tenth_percentage",
                "twelfth_board", "twelfth_stream", "twelfth_year", "twelfth_percentage",
                "ug_degree", "ug_specialization", "ug_university", "ug_year_of_completion",
                "ug_gpa", "ug_backlogs", "ug_gap_years",
                "pg_degree", "pg_specialization", "pg_university", "pg_year_of_completion", "pg_gpa"]
    academic_data = {k: v for k, v in collected.items() if k in academic}
    if academic_data:
        result += "📚 ACADEMIC BACKGROUND:\n"
        for key, value in academic_data.items():
            result += f"  • {key}: {value}\n"
        result += "\n"

    # Test Scores
    tests = [k for k in collected.keys() if any(test in k for test in ["ielts", "toefl", "pte", "gre", "gmat"])]
    test_data = {k: v for k, v in collected.items() if k in tests}
    if test_data:
        result += "📊 TEST SCORES:\n"
        for key, value in test_data.items():
            result += f"  • {key}: {value}\n"
        result += "\n"

    # Work Experience
    work = ["is_working", "company_name", "job_title", "work_start_date",
            "work_end_date", "work_years", "work_relevant"]
    work_data = {k: v for k, v in collected.items() if k in work}
    if work_data:
        result += "💼 WORK EXPERIENCE:\n"
        for key, value in work_data.items():
            result += f"  • {key}: {value}\n"
        result += "\n"

    # Study Abroad Goals
    goals = ["target_countries", "target_degree_level", "target_programs", "preferred_intake"]
    goals_data = {k: v for k, v in collected.items() if k in goals}
    if goals_data:
        result += "🎯 STUDY ABROAD GOALS:\n"
        for key, value in goals_data.items():
            result += f"  • {key}: {value}\n"
        result += "\n"

    # Financial Planning
    financial = ["budget_min", "budget_max", "scholarship_interest", "loan_required"]
    financial_data = {k: v for k, v in collected.items() if k in financial}
    if financial_data:
        result += "💰 FINANCIAL PLANNING:\n"
        for key, value in financial_data.items():
            result += f"  • {key}: {value}\n"
        result += "\n"

    # Journey Phase
    if "journey_phase" in collected:
        result += f"🚀 JOURNEY PHASE: {collected['journey_phase']}\n"

    completion = state.get_completion_percentage()
    result += f"\nCOMPLETION: {completion}%"

    return result


@tool
def validate_and_suggest(field_name: str, value: Any) -> str:
    """
    Validate a field value before collecting and provide suggestions if invalid.

    Use this to check if a user's input is valid before calling collect_field.
    Helps provide better error messages and suggestions.

    Args:
        field_name: Name of the field to validate
        value: The value to check

    Returns:
        Validation result with suggestions for correction if needed
    """
    is_valid, message = validate_field(field_name, value)

    if is_valid:
        return f"✓ Value '{value}' is valid for field '{field_name}'. You can proceed to collect it."
    else:
        suggestions = f"✗ Invalid value for '{field_name}': {message}\n\n"

        # Add field-specific suggestions
        if "date" in field_name:
            suggestions += "Suggestion: Ask user to provide date in YYYY-MM-DD format (e.g., 1999-05-15)"
        elif "percentage" in field_name:
            suggestions += "Suggestion: Ask for a percentage between 0 and 100"
        elif "gpa" in field_name:
            suggestions += "Suggestion: Ask user to specify GPA value and scale (e.g., '8.5 out of 10')"
        elif "ielts" in field_name:
            suggestions += "Suggestion: IELTS scores are band scores from 0 to 9"
        elif "toefl" in field_name:
            suggestions += "Suggestion: TOEFL total is 0-120, sections are 0-30 each"
        elif "gre" in field_name:
            suggestions += "Suggestion: GRE Verbal/Quant are 130-170, AWA is 0-6"

        return suggestions
