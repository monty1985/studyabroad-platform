from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import date, datetime
from uuid import UUID


class ProfileCreate(BaseModel):
    """Schema for creating/updating user profile"""

    # ===== BASIC INFORMATION =====
    date_of_birth: Optional[date] = None
    current_city: Optional[str] = None
    current_state: Optional[str] = None
    current_country: str = "India"

    # ===== EDUCATION - 10TH STANDARD =====
    tenth_board: Optional[str] = Field(None, description="CBSE/ICSE/State")
    tenth_year: Optional[int] = None
    tenth_percentage: Optional[float] = Field(None, ge=0, le=100)

    # ===== 12TH STANDARD =====
    twelfth_board: Optional[str] = None
    twelfth_stream: Optional[str] = Field(None, description="Science/Commerce/Arts")
    twelfth_year: Optional[int] = None
    twelfth_percentage: Optional[float] = Field(None, ge=0, le=100)

    # ===== UNDERGRADUATE =====
    ug_degree: Optional[str] = Field(None, description="BE/BTech/BSc/etc.")
    ug_specialization: Optional[str] = Field(None, description="Computer Science, etc.")
    ug_university: Optional[str] = None
    ug_year_of_completion: Optional[int] = None
    ug_gpa: Optional[float] = Field(None, ge=0, le=10)
    ug_backlogs: Optional[int] = Field(0, ge=0)
    ug_gap_years: Optional[int] = Field(0, ge=0)

    # ===== POSTGRADUATE (if applicable) =====
    pg_degree: Optional[str] = None
    pg_specialization: Optional[str] = None
    pg_university: Optional[str] = None
    pg_year_of_completion: Optional[int] = None
    pg_gpa: Optional[float] = Field(None, ge=0, le=10)

    # ===== TEST SCORES - IELTS =====
    ielts_overall: Optional[float] = Field(None, ge=0, le=9)
    ielts_listening: Optional[float] = Field(None, ge=0, le=9)
    ielts_reading: Optional[float] = Field(None, ge=0, le=9)
    ielts_writing: Optional[float] = Field(None, ge=0, le=9)
    ielts_speaking: Optional[float] = Field(None, ge=0, le=9)
    ielts_test_date: Optional[date] = None

    # ===== TOEFL =====
    toefl_total: Optional[int] = Field(None, ge=0, le=120)
    toefl_reading: Optional[int] = Field(None, ge=0, le=30)
    toefl_listening: Optional[int] = Field(None, ge=0, le=30)
    toefl_speaking: Optional[int] = Field(None, ge=0, le=30)
    toefl_writing: Optional[int] = Field(None, ge=0, le=30)
    toefl_test_date: Optional[date] = None

    # ===== PTE =====
    pte_overall: Optional[int] = Field(None, ge=10, le=90)
    pte_test_date: Optional[date] = None

    # ===== GRE =====
    gre_verbal: Optional[int] = Field(None, ge=130, le=170)
    gre_quant: Optional[int] = Field(None, ge=130, le=170)
    gre_awa: Optional[float] = Field(None, ge=0, le=6)
    gre_total: Optional[int] = Field(None, ge=260, le=340)
    gre_test_date: Optional[date] = None

    # ===== GMAT =====
    gmat_total: Optional[int] = Field(None, ge=200, le=800)
    gmat_test_date: Optional[date] = None

    # ===== WORK EXPERIENCE =====
    is_working: bool = False
    company_name: Optional[str] = None
    job_title: Optional[str] = None
    work_start_date: Optional[date] = None
    work_end_date: Optional[date] = None
    work_years: Optional[int] = Field(0, ge=0)
    work_relevant: bool = False

    # ===== STUDY ABROAD PREFERENCES =====
    target_countries: Optional[List[str]] = Field(None, description="e.g., ['USA', 'Canada', 'UK']")
    target_degree_level: Optional[str] = Field(None, description="Undergraduate/Masters/PhD")
    target_programs: Optional[List[str]] = Field(None, description="e.g., ['Computer Science', 'Data Science']")
    preferred_intake: Optional[str] = Field(None, description="e.g., Fall 2024, Spring 2025")
    budget_min: Optional[float] = Field(None, ge=0)
    budget_max: Optional[float] = Field(None, ge=0)
    scholarship_interest: bool = False
    loan_required: bool = False

    # ===== JOURNEY TRACKING =====
    journey_phase: str = Field("exploration", description="exploration | preparation | shortlisting | application | offer | visa | pre_departure | post_arrival")


class ProfileUpdate(ProfileCreate):
    pass


class ProfileResponse(ProfileCreate):
    """Schema for profile response with ID and metadata"""
    id: UUID
    user_id: UUID
    profile_completion_percentage: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class ProfileCompletion(BaseModel):
    """Schema for profile completion status"""
    completion_percentage: int
    missing_required_fields: List[str]
    missing_optional_fields: List[str]
    filled_fields_count: int
    total_fields_count: int
