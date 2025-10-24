import uuid
from sqlalchemy import Column, String, Boolean, Integer, Float, Date, ARRAY, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from app.core.database import Base
from app.models.base import TimestampMixin


class User(Base, TimestampMixin):
    """User model for authentication."""
    __tablename__ = "users"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    email = Column(String(255), unique=True, nullable=False, index=True)
    password_hash = Column(String(255), nullable=False)
    name = Column(String(255), nullable=False)
    phone = Column(String(20), nullable=True)
    is_active = Column(Boolean, default=True, nullable=False)
    is_verified = Column(Boolean, default=False, nullable=False)

    # Relationships
    profile = relationship("UserProfile", back_populates="user", uselist=False, cascade="all, delete-orphan")
    conversations = relationship("Conversation", back_populates="user", cascade="all, delete-orphan")


class UserProfile(Base, TimestampMixin):
    """User profile model with educational background and preferences."""
    __tablename__ = "user_profiles"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)

    # Basic Info
    date_of_birth = Column(Date, nullable=True)
    current_city = Column(String(100), nullable=True)
    current_state = Column(String(100), nullable=True)
    current_country = Column(String(100), default="India")

    # Education Background - 10th
    tenth_board = Column(String(50), nullable=True)
    tenth_year = Column(Integer, nullable=True)
    tenth_percentage = Column(Float, nullable=True)

    # 12th
    twelfth_board = Column(String(50), nullable=True)
    twelfth_stream = Column(String(50), nullable=True)
    twelfth_year = Column(Integer, nullable=True)
    twelfth_percentage = Column(Float, nullable=True)

    # Undergraduate
    ug_degree = Column(String(100), nullable=True)
    ug_specialization = Column(String(100), nullable=True)
    ug_university = Column(String(255), nullable=True)
    ug_year_of_completion = Column(Integer, nullable=True)
    ug_gpa = Column(Float, nullable=True)
    ug_backlogs = Column(Integer, default=0)
    ug_gap_years = Column(Integer, default=0)

    # Postgraduate
    pg_degree = Column(String(100), nullable=True)
    pg_specialization = Column(String(100), nullable=True)
    pg_university = Column(String(255), nullable=True)
    pg_year_of_completion = Column(Integer, nullable=True)
    pg_gpa = Column(Float, nullable=True)

    # Test Scores - IELTS
    ielts_overall = Column(Float, nullable=True)
    ielts_listening = Column(Float, nullable=True)
    ielts_reading = Column(Float, nullable=True)
    ielts_writing = Column(Float, nullable=True)
    ielts_speaking = Column(Float, nullable=True)
    ielts_test_date = Column(Date, nullable=True)

    # TOEFL
    toefl_total = Column(Integer, nullable=True)
    toefl_reading = Column(Integer, nullable=True)
    toefl_listening = Column(Integer, nullable=True)
    toefl_speaking = Column(Integer, nullable=True)
    toefl_writing = Column(Integer, nullable=True)
    toefl_test_date = Column(Date, nullable=True)

    # PTE
    pte_overall = Column(Integer, nullable=True)
    pte_test_date = Column(Date, nullable=True)

    # GRE
    gre_verbal = Column(Integer, nullable=True)
    gre_quant = Column(Integer, nullable=True)
    gre_awa = Column(Float, nullable=True)
    gre_total = Column(Integer, nullable=True)
    gre_test_date = Column(Date, nullable=True)

    # GMAT
    gmat_total = Column(Integer, nullable=True)
    gmat_test_date = Column(Date, nullable=True)

    # Work Experience
    is_working = Column(Boolean, default=False)
    company_name = Column(String(255), nullable=True)
    job_title = Column(String(255), nullable=True)
    work_start_date = Column(Date, nullable=True)
    work_end_date = Column(Date, nullable=True)
    work_years = Column(Integer, default=0)
    work_relevant = Column(Boolean, default=False)

    # Study Abroad Preferences
    target_countries = Column(ARRAY(String), nullable=True)
    target_degree_level = Column(String(50), nullable=True)
    target_programs = Column(ARRAY(String), nullable=True)
    preferred_intake = Column(String(50), nullable=True)
    budget_min = Column(Float, nullable=True)
    budget_max = Column(Float, nullable=True)
    scholarship_interest = Column(Boolean, default=False)
    loan_required = Column(Boolean, default=False)

    # Journey Tracking
    journey_phase = Column(String(50), default="exploration")
    profile_completion_percentage = Column(Integer, default=0)

    # Relationships
    user = relationship("User", back_populates="profile")
