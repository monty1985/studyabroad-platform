"""
Pydantic schemas for intake service

Validation schemas for all 10 stages of the intake wizard.
Each stage has specific field requirements and validation rules.
"""

from pydantic import BaseModel, Field, validator, model_validator
from typing import Optional, List, Dict, Any, Literal
from datetime import date, datetime
from uuid import UUID


# ============================================================================
# Base Schemas
# ============================================================================

class IntakeSessionBase(BaseModel):
    """Base schema for intake session"""
    actor: Literal["student", "parent", "both"] = Field(..., description="Who is completing the form")
    intent: Literal["explore", "prepare", "apply"] = Field(..., description="User's intent level")


class IntakeSessionCreate(IntakeSessionBase):
    """Schema for creating new intake session"""
    pass


class IntakeSessionUpdate(BaseModel):
    """Schema for updating intake session"""
    payload: Optional[Dict[str, Any]] = None
    stage_pointer: Optional[int] = Field(None, ge=1, le=10)
    scores: Optional[Dict[str, float]] = None
    flags: Optional[Dict[str, Any]] = None


class IntakeSessionResponse(IntakeSessionBase):
    """Schema for intake session response"""
    id: UUID
    user_id: UUID
    stage_pointer: int
    payload: Dict[str, Any]
    scores: Dict[str, float]
    flags: Dict[str, Any]
    created_at: datetime
    updated_at: Optional[datetime]
    completed_at: Optional[datetime]

    class Config:
        orm_mode = True


# ============================================================================
# Stage-Specific Payload Schemas
# ============================================================================

class Stage1HelloGoalsPayload(BaseModel):
    """Stage 1: Hello & Goals validation"""
    actor: Literal["student", "parent", "both"]
    intent: Literal["explore", "prepare", "apply"]
    target_degree_level: Literal["Bachelors", "Masters", "PhD", "MBA", "Diploma"]
    target_programs: List[str] = Field(..., min_items=1, max_items=5)
    target_countries: List[str] = Field(..., min_items=1, max_items=10)

    @validator("target_programs")
    def validate_programs(cls, v):
        if not v or len(v) == 0:
            raise ValueError("At least one program must be selected")
        return v

    @validator("target_countries")
    def validate_countries(cls, v):
        if not v or len(v) == 0:
            raise ValueError("At least one country must be selected")
        return v


class Stage2TimelinePayload(BaseModel):
    """Stage 2: Timeline validation"""
    preferred_intake: str = Field(..., description="e.g., Fall 2025, Spring 2026")
    journey_phase: Optional[Literal[
        "Just Exploring",
        "Preparing",
        "Applying",
        "Admitted",
        "Visa Stage"
    ]] = None

    @validator("preferred_intake")
    def validate_intake(cls, v):
        # Basic format check (Season YYYY)
        parts = v.split()
        if len(parts) != 2:
            raise ValueError("Intake must be in format 'Season YYYY' (e.g., 'Fall 2025')")
        season, year = parts
        if season not in ["Fall", "Spring", "Summer", "Winter"]:
            raise ValueError("Season must be Fall, Spring, Summer, or Winter")
        try:
            year_int = int(year)
            if year_int < 2024 or year_int > 2030:
                raise ValueError("Year must be between 2024 and 2030")
        except ValueError:
            raise ValueError("Year must be a valid number")
        return v


class Stage3BudgetPayload(BaseModel):
    """Stage 3: Budget validation"""
    budget_min: float = Field(..., ge=0, description="Minimum annual budget in USD")
    budget_max: float = Field(..., ge=0, description="Maximum annual budget in USD")
    scholarship_interest: bool = Field(default=False)
    loan_required: bool = Field(default=False)
    has_savings: Optional[bool] = None
    loan_approved: Optional[bool] = None

    @model_validator(mode='after')
    def validate_budget_range(self):
        if self.budget_min and self.budget_max and self.budget_max < self.budget_min:
            raise ValueError("Maximum budget must be greater than or equal to minimum budget")
        return self


class Stage4AcademicsPayload(BaseModel):
    """Stage 4: Academics validation (conditional based on degree level)"""

    # 12th grade (for Bachelors applicants)
    twelfth_board: Optional[str] = None
    twelfth_stream: Optional[str] = None
    twelfth_year: Optional[int] = Field(None, ge=2000, le=2030)
    twelfth_percentage: Optional[float] = Field(None, ge=0, le=100)

    # 10th grade (optional)
    tenth_board: Optional[str] = None
    tenth_year: Optional[int] = Field(None, ge=2000, le=2030)
    tenth_percentage: Optional[float] = Field(None, ge=0, le=100)

    # Undergraduate (for Masters/PhD applicants)
    ug_degree: Optional[str] = None
    ug_specialization: Optional[str] = None
    ug_university: Optional[str] = None
    ug_year_of_completion: Optional[int] = Field(None, ge=2000, le=2030)
    ug_gpa: Optional[float] = Field(None, ge=0, le=10)
    ug_gpa_scale: Optional[Literal["4.0", "10.0"]] = None
    ug_backlogs: Optional[int] = Field(None, ge=0, le=50)
    ug_gap_years: Optional[int] = Field(None, ge=0, le=10)

    # Postgraduate (for PhD applicants)
    pg_degree: Optional[str] = None
    pg_specialization: Optional[str] = None
    pg_university: Optional[str] = None
    pg_year_of_completion: Optional[int] = Field(None, ge=2000, le=2030)
    pg_gpa: Optional[float] = Field(None, ge=0, le=10)
    pg_gpa_scale: Optional[Literal["4.0", "10.0"]] = None


class Stage5ProgramFitPayload(BaseModel):
    """Stage 5: Program Fit validation"""
    research_interests: Optional[List[str]] = Field(default_factory=list)
    career_goals: Optional[str] = None
    preferred_specializations: Optional[List[str]] = Field(default_factory=list)
    shortlisted_universities: Optional[List[str]] = Field(default_factory=list)
    previous_counseling: Optional[bool] = None
    is_reapplicant: Optional[bool] = None


class Stage6DocumentsPayload(BaseModel):
    """Stage 6: Documents validation (only for prepare/apply intents)"""
    has_passport: Optional[bool] = None
    passport_number: Optional[str] = None
    passport_expiry: Optional[date] = None
    has_transcripts: Optional[bool] = None
    has_lor_writers: Optional[bool] = None
    lor_writers_count: Optional[int] = Field(None, ge=0, le=10)
    has_sop_draft: Optional[bool] = None


class Stage7VisaPayload(BaseModel):
    """Stage 7: Visa validation (only for apply intent)"""
    visa_preferences: Optional[List[str]] = Field(default_factory=list)
    has_financial_docs: Optional[bool] = None
    has_health_insurance: Optional[bool] = None
    has_tb_test: Optional[bool] = None  # Required for some countries
    has_aps_certificate: Optional[bool] = None  # Required for Germany


class Stage8SupportPayload(BaseModel):
    """Stage 8: Support validation"""
    needs_ielts_prep: Optional[bool] = None
    needs_toefl_prep: Optional[bool] = None
    needs_gre_prep: Optional[bool] = None
    needs_gmat_prep: Optional[bool] = None
    needs_counseling: Optional[bool] = None
    needs_application_help: Optional[bool] = None
    needs_visa_guidance: Optional[bool] = None


class Stage9ParentViewPayload(BaseModel):
    """Stage 9: Parent View validation (only for parent/both actors)"""
    parent_financial_commitment: Optional[Literal["Full", "Partial", "None"]] = None
    parent_support_level: Optional[Literal["High", "Medium", "Low"]] = None
    parent_communication_preference: Optional[Literal["Email", "Phone", "Both"]] = None
    parent_involvement: Optional[str] = None


class Stage10CommitPayload(BaseModel):
    """Stage 10: Final confirmation (all fields optional - read-only summary)"""
    terms_accepted: bool = Field(..., description="User must accept terms")
    marketing_consent: Optional[bool] = None


# ============================================================================
# Task Schemas
# ============================================================================

class IntakeTaskBase(BaseModel):
    """Base schema for intake task"""
    title: str = Field(..., max_length=200)
    description: Optional[str] = None
    category: Optional[str] = None
    priority: Literal["high", "medium", "low"]
    due_date: Optional[date] = None
    dependencies: List[str] = Field(default_factory=list)


class IntakeTaskCreate(IntakeTaskBase):
    """Schema for creating intake task"""
    session_id: UUID


class IntakeTaskUpdate(BaseModel):
    """Schema for updating intake task"""
    completed: Optional[bool] = None


class IntakeTaskResponse(IntakeTaskBase):
    """Schema for intake task response"""
    id: UUID
    session_id: UUID
    completed: bool
    created_at: datetime

    class Config:
        orm_mode = True


# ============================================================================
# Score Schemas
# ============================================================================

class ScoresResponse(BaseModel):
    """Schema for scores response"""
    exposure: float = Field(..., ge=0, le=10, description="Familiarity score (0-10)")
    readiness: float = Field(..., ge=0, le=100, description="Preparation score (0-100)")
    affordability: float = Field(..., ge=0, le=100, description="Financial readiness (0-100)")
    updated_at: datetime


# ============================================================================
# Submission Schema
# ============================================================================

class IntakeSubmitRequest(BaseModel):
    """Schema for final submission"""
    confirm: bool = Field(..., description="User confirms all data is correct")


class IntakeSubmitResponse(BaseModel):
    """Schema for submission response"""
    message: str
    profile_id: UUID
    tasks_generated: int
    scores: ScoresResponse


# ============================================================================
# Full Payload Schema (All Stages Combined)
# ============================================================================

class FullIntakePayload(BaseModel):
    """Complete payload schema combining all stages"""

    # Stage 1: Hello & Goals
    actor: Optional[str] = None
    intent: Optional[str] = None
    target_degree_level: Optional[str] = None
    target_programs: Optional[List[str]] = None
    target_countries: Optional[List[str]] = None

    # Stage 2: Timeline
    preferred_intake: Optional[str] = None
    journey_phase: Optional[str] = None

    # Stage 3: Budget
    budget_min: Optional[float] = None
    budget_max: Optional[float] = None
    scholarship_interest: Optional[bool] = None
    loan_required: Optional[bool] = None
    has_savings: Optional[bool] = None
    loan_approved: Optional[bool] = None

    # Stage 4: Academics
    twelfth_board: Optional[str] = None
    twelfth_stream: Optional[str] = None
    twelfth_year: Optional[int] = None
    twelfth_percentage: Optional[float] = None
    tenth_board: Optional[str] = None
    tenth_year: Optional[int] = None
    tenth_percentage: Optional[float] = None
    ug_degree: Optional[str] = None
    ug_specialization: Optional[str] = None
    ug_university: Optional[str] = None
    ug_year_of_completion: Optional[int] = None
    ug_gpa: Optional[float] = None
    ug_gpa_scale: Optional[str] = None
    ug_backlogs: Optional[int] = None
    ug_gap_years: Optional[int] = None
    pg_degree: Optional[str] = None
    pg_specialization: Optional[str] = None
    pg_university: Optional[str] = None
    pg_year_of_completion: Optional[int] = None
    pg_gpa: Optional[float] = None
    pg_gpa_scale: Optional[str] = None

    # Stage 5: Program Fit
    research_interests: Optional[List[str]] = None
    career_goals: Optional[str] = None
    preferred_specializations: Optional[List[str]] = None
    shortlisted_universities: Optional[List[str]] = None
    previous_counseling: Optional[bool] = None
    is_reapplicant: Optional[bool] = None

    # Stage 6: Documents
    has_passport: Optional[bool] = None
    passport_number: Optional[str] = None
    passport_expiry: Optional[date] = None
    has_transcripts: Optional[bool] = None
    has_lor_writers: Optional[bool] = None
    lor_writers_count: Optional[int] = None
    has_sop_draft: Optional[bool] = None

    # Stage 7: Visa
    visa_preferences: Optional[List[str]] = None
    has_financial_docs: Optional[bool] = None
    has_health_insurance: Optional[bool] = None
    has_tb_test: Optional[bool] = None
    has_aps_certificate: Optional[bool] = None

    # Stage 8: Support
    needs_ielts_prep: Optional[bool] = None
    needs_toefl_prep: Optional[bool] = None
    needs_gre_prep: Optional[bool] = None
    needs_gmat_prep: Optional[bool] = None
    needs_counseling: Optional[bool] = None
    needs_application_help: Optional[bool] = None
    needs_visa_guidance: Optional[bool] = None

    # Stage 9: Parent View
    parent_financial_commitment: Optional[str] = None
    parent_support_level: Optional[str] = None
    parent_communication_preference: Optional[str] = None
    parent_involvement: Optional[str] = None

    # Stage 10: Commit
    terms_accepted: Optional[bool] = None
    marketing_consent: Optional[bool] = None
