"""
Database models for intake service

IntakeSession: Stores user's progress through the 10-stage wizard
Task: Generated tasks based on user profile
"""

from sqlalchemy import Column, String, Integer, Boolean, DateTime, ForeignKey, Text, Date
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
import uuid

from app.core.database import Base
from app.models.base import TimestampMixin


class IntakeSession(Base, TimestampMixin):
    """
    Intake session model for TurboTax-style wizard

    Stores user's progress through 10 stages with adaptive branching.
    Each session has a JSON payload containing all collected data.
    """
    __tablename__ = "intake_sessions"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False, index=True)

    # Progress tracking
    stage_pointer = Column(Integer, default=1, nullable=False)  # Current stage (1-10)

    # User context
    actor = Column(String(10), nullable=False)  # student, parent, both
    intent = Column(String(10), nullable=False)  # explore, prepare, apply

    # All collected data stored as JSON
    payload = Column(JSONB, nullable=False, default=dict)

    # Calculated scores
    scores = Column(
        JSONB,
        nullable=False,
        default={"exposure": 0, "readiness": 0, "affordability": 0}
    )

    # Feature flags
    flags = Column(JSONB, nullable=False, default=dict)

    # Completion timestamp
    completed_at = Column(DateTime(timezone=True), nullable=True)

    # Relationships
    tasks = relationship("IntakeTask", back_populates="session", cascade="all, delete-orphan")
    user = relationship("User", foreign_keys=[user_id])

    def __repr__(self):
        return f"<IntakeSession(id={self.id}, user_id={self.user_id}, stage={self.stage_pointer})>"


class IntakeTask(Base):
    """
    Generated tasks based on intake session profile

    Examples: Apply for passport, take IELTS, request transcripts, etc.
    Tasks have dependencies and are prioritized by due date.
    """
    __tablename__ = "intake_tasks"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    session_id = Column(
        UUID(as_uuid=True),
        ForeignKey("intake_sessions.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    # Task details
    title = Column(String(200), nullable=False)
    description = Column(Text, nullable=True)
    category = Column(String(50), nullable=True)  # document, test, application, visa
    priority = Column(String(10), nullable=False)  # high, medium, low

    # Timeline
    due_date = Column(Date, nullable=True)

    # Dependencies (array of task IDs)
    dependencies = Column(JSONB, nullable=False, default=list)

    # Status
    completed = Column(Boolean, default=False, nullable=False)

    # Timestamp
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    # Relationships
    session = relationship("IntakeSession", back_populates="tasks")

    def __repr__(self):
        return f"<IntakeTask(id={self.id}, title='{self.title}', priority={self.priority})>"
