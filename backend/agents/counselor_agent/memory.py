"""
Simple Memory System for Student Counselor Agent
Manages user profiles and conversation history using JSON files
"""

import json
import os
from datetime import datetime
from pathlib import Path
from typing import Dict, List, Optional


class StudentMemory:
    """
    Manages student profiles and conversation history.

    Features:
    - User profiles (supports both US domestic and international students)
    - Conversation history (past sessions)
    - Simple file-based persistence (JSON)

    Profile Fields:
    - Common: name, interests, goals
    - US Domestic: grade, sat_score
    - International: student_type, country, gre_score, toefl_score, current_degree,
                     gpa, work_experience, journey_phase, target_degree, target_universities
    """

    def __init__(self, profiles_dir: str = "user_profiles"):
        """Initialize memory system with profiles directory."""
        self.profiles_dir = Path(profiles_dir)
        self.profiles_dir.mkdir(exist_ok=True)

    def get_profile_path(self, user_id: str) -> Path:
        """Get path to user's profile file."""
        return self.profiles_dir / f"{user_id}.json"

    def user_exists(self, user_id: str) -> bool:
        """Check if user profile exists."""
        return self.get_profile_path(user_id).exists()

    def create_user(self, user_id: str, name: str, grade: int = None,
                    sat_score: int = None, interests: List[str] = None,
                    goals: str = None,
                    # New fields for international students
                    student_type: str = None,
                    country: str = None,
                    current_degree: str = None,
                    gpa: float = None,
                    gre_score: int = None,
                    toefl_score: int = None,
                    ielts_score: float = None,
                    work_experience: int = None,
                    education_level: str = None,
                    journey_phase: str = None,
                    target_degree: str = None,
                    target_universities: List[str] = None,
                    exams_needed: List[str] = None) -> Dict:
        """
        Create a new user profile.

        Args:
            user_id: Unique identifier for student
            name: Student's name

            # US Domestic fields
            grade: Grade level (9-12 for high school, 13-16 for college)
            sat_score: SAT score if available

            # International student fields
            student_type: "us_undergrad" or "international_masters"
            country: Student's country (e.g., "India", "USA")
            current_degree: Current degree (e.g., "BE Computer Science")
            gpa: GPA (e.g., 3.5 or 75 for percentage)
            gre_score: GRE score (260-340)
            toefl_score: TOEFL score (0-120)
            ielts_score: IELTS score (0-9)
            work_experience: Years of work experience
            education_level: "high_school", "bachelors", "masters", "phd"
            journey_phase: "exploration", "preparation", "application", "visa", "pre_departure"
            target_degree: Target degree program (e.g., "MS Computer Science")
            target_universities: List of target universities
            exams_needed: List of required exams (e.g., ["GRE", "TOEFL"])

            # Common fields
            interests: List of academic/career interests
            goals: Career or educational goals

        Returns:
            User profile dictionary
        """
        profile = {
            "user_id": user_id,
            "name": name,
            "created_at": datetime.now().isoformat(),
            "last_active": datetime.now().isoformat(),
            "conversations": [],

            # Common fields
            "interests": interests or [],
            "goals": goals or "",

            # US domestic fields (kept for backward compatibility)
            "grade": grade,
            "sat_score": sat_score,

            # International student fields
            "student_type": student_type,
            "country": country,
            "current_degree": current_degree,
            "gpa": gpa,
            "gre_score": gre_score,
            "toefl_score": toefl_score,
            "ielts_score": ielts_score,
            "work_experience": work_experience,
            "education_level": education_level,
            "journey_phase": journey_phase,
            "target_degree": target_degree,
            "target_universities": target_universities or [],
            "exams_needed": exams_needed or []
        }

        self.save_profile(user_id, profile)
        return profile

    def load_profile(self, user_id: str) -> Optional[Dict]:
        """
        Load user profile from file.

        Returns:
            User profile dict or None if not found
        """
        profile_path = self.get_profile_path(user_id)

        if not profile_path.exists():
            return None

        try:
            with open(profile_path, 'r') as f:
                return json.load(f)
        except Exception as e:
            print(f"Error loading profile: {e}")
            return None

    def save_profile(self, user_id: str, profile: Dict):
        """Save user profile to file."""
        profile_path = self.get_profile_path(user_id)

        try:
            with open(profile_path, 'w') as f:
                json.dump(profile, f, indent=2)
        except Exception as e:
            print(f"Error saving profile: {e}")

    def update_profile(self, user_id: str, **kwargs):
        """
        Update specific fields in user profile.

        Example:
            memory.update_profile("student123", sat_score=1450, interests=["CS", "AI"])
        """
        profile = self.load_profile(user_id)
        if not profile:
            print(f"User {user_id} not found")
            return

        # Update fields
        for key, value in kwargs.items():
            if key in profile and value is not None:
                profile[key] = value

        profile["last_active"] = datetime.now().isoformat()
        self.save_profile(user_id, profile)

    def add_conversation(self, user_id: str, messages: List[Dict]):
        """
        Save a conversation to user's history.

        Args:
            user_id: User identifier
            messages: List of message dicts from the conversation
        """
        profile = self.load_profile(user_id)
        if not profile:
            print(f"User {user_id} not found")
            return

        conversation = {
            "timestamp": datetime.now().isoformat(),
            "date": datetime.now().strftime("%Y-%m-%d"),
            "message_count": len(messages),
            "messages": messages
        }

        profile["conversations"].append(conversation)
        profile["last_active"] = datetime.now().isoformat()

        self.save_profile(user_id, profile)

    def get_conversation_summary(self, user_id: str, last_n: int = 3) -> str:
        """
        Get a summary of recent conversations.

        Args:
            user_id: User identifier
            last_n: Number of recent conversations to summarize

        Returns:
            Summary string for context
        """
        profile = self.load_profile(user_id)
        if not profile or not profile.get("conversations"):
            return "No previous conversations."

        recent = profile["conversations"][-last_n:]

        summary_parts = []
        for conv in recent:
            date = conv.get("date", "Unknown date")
            msg_count = conv.get("message_count", 0)

            # Get a brief preview of the conversation
            messages = conv.get("messages", [])
            if messages:
                first_user_msg = next(
                    (m["content"] for m in messages if hasattr(m, 'get') and m.get("role") == "user"),
                    "No user message"
                )
                summary_parts.append(f"- {date}: Discussed '{first_user_msg[:50]}...' ({msg_count} messages)")

        return "\n".join(summary_parts) if summary_parts else "No recent conversations."

    def get_user_context(self, user_id: str) -> str:
        """
        Get formatted user context for injection into prompts.

        Generates appropriate context based on student type (US domestic vs international).

        Returns:
            Context string describing the student
        """
        profile = self.load_profile(user_id)
        if not profile:
            return "New student (no profile available)"

        context_parts = []

        # Basic info
        name = profile.get("name", "Student")
        context_parts.append(f"Student: {name}")

        # Detect student type
        student_type = profile.get("student_type")

        # Auto-detect if not explicitly set
        if not student_type:
            if profile.get("gre_score") or profile.get("current_degree"):
                student_type = "international_masters"
            else:
                student_type = "us_undergrad"

        context_parts.append(f"Student Type: {student_type}")

        # Add fields based on student type
        if student_type == "international_masters":
            # International student context
            if profile.get("country"):
                context_parts.append(f"Country: {profile['country']}")

            if profile.get("current_degree"):
                context_parts.append(f"Current Degree: {profile['current_degree']}")

            if profile.get("gpa"):
                context_parts.append(f"GPA: {profile['gpa']}")

            if profile.get("gre_score"):
                context_parts.append(f"GRE Score: {profile['gre_score']}")

            if profile.get("toefl_score"):
                context_parts.append(f"TOEFL Score: {profile['toefl_score']}")

            if profile.get("ielts_score"):
                context_parts.append(f"IELTS Score: {profile['ielts_score']}")

            if profile.get("work_experience"):
                years = profile['work_experience']
                context_parts.append(f"Work Experience: {years} year{'s' if years != 1 else ''}")

            if profile.get("journey_phase"):
                context_parts.append(f"Journey Phase: {profile['journey_phase']}")

            if profile.get("target_degree"):
                context_parts.append(f"Target Degree: {profile['target_degree']}")

            if profile.get("target_universities"):
                universities = ", ".join(profile["target_universities"])
                context_parts.append(f"Target Universities: {universities}")

        else:
            # US domestic student context
            if profile.get("grade"):
                grade = profile["grade"]
                if grade <= 12:
                    context_parts.append(f"Grade: {grade} (High School)")
                else:
                    year = ["Freshman", "Sophomore", "Junior", "Senior"][min(grade - 13, 3)]
                    context_parts.append(f"Year: {year} (College)")

            if profile.get("sat_score"):
                context_parts.append(f"SAT Score: {profile['sat_score']}")

        # Common fields for both types
        if profile.get("interests"):
            interests = ", ".join(profile["interests"])
            context_parts.append(f"Interests: {interests}")

        if profile.get("goals"):
            context_parts.append(f"Goals: {profile['goals']}")

        # Activity
        conv_count = len(profile.get("conversations", []))
        context_parts.append(f"Previous sessions: {conv_count}")

        return "\n".join(context_parts)

    def list_users(self) -> List[str]:
        """List all user IDs with profiles."""
        return [f.stem for f in self.profiles_dir.glob("*.json")]


# Convenience function for quick testing
def demo_memory():
    """Demonstrate memory system usage."""
    print("="*60)
    print("STUDENT MEMORY SYSTEM DEMO")
    print("="*60)

    memory = StudentMemory()

    # Create a test student
    print("\n1. Creating student profile...")
    profile = memory.create_user(
        user_id="demo_student",
        name="Alex Chen",
        grade=12,
        sat_score=1450,
        interests=["Computer Science", "AI", "Robotics"],
        goals="Get into a top CS program and study machine learning"
    )
    print(f"Created: {profile['name']}")

    # Get context
    print("\n2. User context:")
    print(memory.get_user_context("demo_student"))

    # Simulate conversation
    print("\n3. Saving a conversation...")
    sample_messages = [
        {"role": "user", "content": "What colleges should I consider for CS?"},
        {"role": "assistant", "content": "Based on your SAT score of 1450..."}
    ]
    memory.add_conversation("demo_student", sample_messages)

    # Get summary
    print("\n4. Conversation summary:")
    print(memory.get_conversation_summary("demo_student"))

    print("\n" + "="*60)
    print("Demo complete! Check user_profiles/demo_student.json")
    print("="*60)


if __name__ == "__main__":
    demo_memory()
