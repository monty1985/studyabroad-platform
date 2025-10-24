"""
Prompt Manager for Student Counselor Agent
Dynamically selects appropriate persona based on student profile
"""

from typing import Dict, Optional
from .personas.us_undergrad import US_UNDERGRAD_PROMPT
from .personas.international_masters import INTERNATIONAL_MASTERS_PROMPT
from .personas.international_masters_v2 import INTERNATIONAL_MASTERS_V2_PROMPT


class PromptManager:
    """
    Manages system prompts for different student personas.

    Selects appropriate prompt based on student profile and injects user context.
    """

    @staticmethod
    def detect_student_type(profile: Dict) -> str:
        """
        Detect student type from profile.

        Args:
            profile: Student profile dictionary

        Returns:
            Student type string: "us_undergrad" or "international_masters"
        """
        # Explicit student_type field takes precedence
        if profile.get("student_type"):
            return profile["student_type"]

        # Fallback detection based on profile characteristics
        # If they have GRE score or current_degree, likely international graduate student
        if profile.get("gre_score") or profile.get("current_degree"):
            return "international_masters"

        # If they have country field and it's not USA
        if profile.get("country") and profile["country"].lower() != "usa":
            # Could be undergrad or masters, check education_level
            if profile.get("education_level") in ["masters", "bachelors"]:
                return "international_masters"

        # Default to US undergrad (existing behavior)
        return "us_undergrad"

    @staticmethod
    def get_system_prompt(
        user_context: Optional[str] = None,
        profile: Optional[Dict] = None,
        conversation_summary: Optional[str] = None,
        version: str = "v2"  # Default to v2 (context-aware)
    ) -> str:
        """
        Get appropriate system prompt based on student profile.

        Args:
            user_context: Formatted user context string (optional)
            profile: Student profile dictionary (optional, for type detection)
            conversation_summary: Previous conversation summary (optional, for long conversations)

        Returns:
            Complete system prompt with context injected
        """
        # Detect student type
        if profile:
            student_type = PromptManager.detect_student_type(profile)
        else:
            # No profile provided, default to US undergrad
            student_type = "us_undergrad"

        # Select appropriate base prompt (with version support)
        if student_type == "international_masters":
            if version == "v2":
                base_prompt = INTERNATIONAL_MASTERS_V2_PROMPT
            else:
                base_prompt = INTERNATIONAL_MASTERS_PROMPT
        else:
            # US undergrad doesn't have v2 yet, use v1
            base_prompt = US_UNDERGRAD_PROMPT

        # Build complete prompt with optional context sections
        prompt_parts = [base_prompt]

        # Add conversation summary if provided (for context continuity in long conversations)
        if conversation_summary:
            prompt_parts.append(f"""
PREVIOUS CONVERSATION SUMMARY:
{conversation_summary}

This summary provides context from your earlier interactions with this student. Use it to maintain continuity and avoid repeating previously discussed information.""")

        # Add current student context if provided
        if user_context:
            prompt_parts.append(f"""
STUDENT PROFILE:
{user_context}

Use this profile information to personalize your guidance. Reference their background, goals, and qualifications naturally in your advice.""")

        return "\n".join(prompt_parts)

    @staticmethod
    def get_available_personas() -> list:
        """
        Get list of available persona types.

        Returns:
            List of persona type strings
        """
        return ["us_undergrad", "international_masters"]


# Convenience function for backward compatibility
def get_counselor_prompt(
    user_context: Optional[str] = None,
    profile: Optional[Dict] = None,
    conversation_summary: Optional[str] = None,
    version: str = "v2"
) -> str:
    """
    Convenience function to get counselor prompt.

    Args:
        user_context: Formatted user context string
        profile: Student profile dictionary
        conversation_summary: Previous conversation summary

    Returns:
        System prompt
    """
    return PromptManager.get_system_prompt(
        user_context=user_context,
        profile=profile,
        conversation_summary=conversation_summary,
        version=version
    )
