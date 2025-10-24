"""
Context Builder Service for Maya Agent

Builds rich, comprehensive context from UserProfile + IntakeSession data
to enable truly personalized AI counseling.
"""

from sqlalchemy.orm import Session
from typing import Dict, Optional, Tuple
from app.models.user import User, UserProfile
from app.core.config import settings
from intake_service.models import IntakeSession


class ContextBuilder:
    """Builds comprehensive user context for Maya agent"""

    @staticmethod
    def get_intake_session(user_id: str, db: Session) -> Optional[IntakeSession]:
        """
        Get the most recent completed intake session for a user.

        Args:
            user_id: User UUID
            db: Database session

        Returns:
            IntakeSession or None if not found
        """
        return db.query(IntakeSession).filter(
            IntakeSession.user_id == user_id
        ).order_by(IntakeSession.created_at.desc()).first()

    @staticmethod
    def build_rich_context(
        user: User,
        profile: Optional[UserProfile],
        intake_session: Optional[IntakeSession]
    ) -> Dict:
        """
        Build comprehensive context from all user data sources.

        Args:
            user: User model
            profile: UserProfile model (optional)
            intake_session: IntakeSession model (optional)

        Returns:
            Dictionary with formatted_string, dict representation, and welcome message
        """
        # Debug: Log context building start
        if settings.is_debug_mode:
            print("\n[Context Builder] Starting context extraction...")
            print(f"[Context Builder] User: {user.email}")

        context_data = {
            "user_basic": {
                "name": user.name,
                "email": user.email
            },
            "profile": {},
            "intake": {},
            "completion_status": "none"
        }

        # Add profile data
        if profile:
            context_data["profile"] = ContextBuilder._extract_profile_data(profile)
            context_data["completion_status"] = "partial"
            if settings.is_debug_mode:
                print(f"[Context Builder] ✓ Profile data extracted: {len(context_data['profile'])} fields")
        else:
            if settings.is_debug_mode:
                print("[Context Builder] ✗ No profile data found")

        # Add intake data
        if intake_session:
            context_data["intake"] = ContextBuilder._extract_intake_data(intake_session)
            if intake_session.completed_at:
                context_data["completion_status"] = "complete"
            if settings.is_debug_mode:
                print(f"[Context Builder] ✓ Intake session extracted: Stage {intake_session.stage_pointer}/10")
                print(f"[Context Builder]   - Status: {'COMPLETED' if intake_session.completed_at else 'IN PROGRESS'}")
                print(f"[Context Builder]   - Actor: {intake_session.actor}, Intent: {intake_session.intent}")
        else:
            if settings.is_debug_mode:
                print("[Context Builder] ✗ No intake session found")

        # Build formatted string for agent
        formatted_string = ContextBuilder._format_context_string(context_data)

        # Build welcome message
        welcome_message = ContextBuilder._build_welcome_message(context_data)

        return {
            "formatted_string": formatted_string,
            "dict": context_data,
            "welcome_message": welcome_message,
            "completion_status": context_data["completion_status"]
        }

    @staticmethod
    def _extract_profile_data(profile: UserProfile) -> Dict:
        """Extract relevant data from UserProfile"""
        data = {}

        # Test scores
        if profile.gre_total:
            data["gre_score"] = profile.gre_total
        if profile.toefl_total:
            data["toefl_score"] = profile.toefl_total
        elif profile.ielts_overall:
            data["ielts_score"] = profile.ielts_overall

        # Academic background
        if profile.ug_degree:
            data["degree"] = f"{profile.ug_degree}"
            if profile.ug_specialization:
                data["degree"] += f" in {profile.ug_specialization}"
        if profile.ug_gpa:
            data["gpa"] = profile.ug_gpa

        # Work experience
        if profile.work_years:
            data["work_experience_years"] = profile.work_years
            if profile.company_name:
                data["company"] = profile.company_name
            if profile.job_title:
                data["job_title"] = profile.job_title

        # Preferences
        if profile.target_countries:
            data["target_countries"] = profile.target_countries
        if profile.target_degree_level:
            data["target_degree_level"] = profile.target_degree_level
        if profile.target_programs:
            data["target_programs"] = profile.target_programs
        if profile.journey_phase:
            data["journey_phase"] = profile.journey_phase

        return data

    @staticmethod
    def _extract_intake_data(intake_session: IntakeSession) -> Dict:
        """Extract relevant data from IntakeSession payload (FLAT structure)"""
        data = {
            "actor": intake_session.actor,
            "intent": intake_session.intent,
            "scores": intake_session.scores,
            "stage_reached": intake_session.stage_pointer
        }

        payload = intake_session.payload or {}

        # Extract goals data (Stage 1)
        goals = {}
        if payload.get("primary_goal"):
            goals["primary_goal"] = payload["primary_goal"]
        if payload.get("target_degree_level"):
            goals["target_degree_level"] = payload["target_degree_level"]
        if payload.get("target_programs"):
            goals["target_programs"] = payload["target_programs"]
        if payload.get("target_countries"):
            goals["target_countries"] = payload["target_countries"]
        if payload.get("preferred_intake"):
            goals["target_intake"] = payload["preferred_intake"]
        if goals:
            data["goals"] = goals

        # Extract timeline data (Stage 2)
        timeline = {}
        if payload.get("application_timeline"):
            timeline["application_timeline"] = payload["application_timeline"]
        if payload.get("readiness_months"):
            timeline["readiness_months"] = payload["readiness_months"]
        if timeline:
            data["timeline"] = timeline

        # Extract budget data (Stage 3)
        budget = {}
        if payload.get("total_budget_range"):
            budget["total_budget_range"] = payload["total_budget_range"]
        elif payload.get("budget_min") or payload.get("budget_max"):
            # Construct range from min/max
            budget["total_budget_range"] = f"${payload.get('budget_min', 0):,} - ${payload.get('budget_max', 0):,}"
        if payload.get("funding_sources"):
            budget["funding_sources"] = payload["funding_sources"]
        if budget:
            data["budget"] = budget

        # Extract academics data (Stage 4)
        academics = {}
        if payload.get("ug_degree"):
            academics["ug_degree"] = payload["ug_degree"]
        if payload.get("ug_specialization"):
            academics["ug_specialization"] = payload["ug_specialization"]
        if payload.get("ug_university"):
            academics["ug_university"] = payload["ug_university"]
        if payload.get("ug_gpa"):
            academics["ug_gpa"] = payload["ug_gpa"]
        if payload.get("ielts_overall"):
            academics["ielts_overall"] = payload["ielts_overall"]
        if payload.get("toefl_total"):
            academics["toefl_total"] = payload["toefl_total"]
        if payload.get("gre_total"):
            academics["gre_total"] = payload["gre_total"]
        if payload.get("gmat_total"):
            academics["gmat_total"] = payload["gmat_total"]
        if academics:
            data["academics"] = academics

        # Extract program fit data (Stage 5)
        program_fit = {}
        if payload.get("university_tier_preference"):
            program_fit["university_tier_preference"] = payload["university_tier_preference"]
        if payload.get("shortlisted_universities"):
            program_fit["shortlisted_universities"] = payload["shortlisted_universities"]
        if program_fit:
            data["program_fit"] = program_fit

        # Extract documents status (Stage 6)
        documents = {}
        if payload.get("has_passport"):
            documents["has_passport"] = payload["has_passport"]
        if payload.get("transcripts_ready"):
            documents["transcripts_ready"] = payload["transcripts_ready"]
        if payload.get("lor_writers_identified"):
            documents["lor_writers_identified"] = payload["lor_writers_identified"]
        if payload.get("sop_status"):
            documents["sop_status"] = payload["sop_status"]
        if documents:
            data["documents_status"] = documents

        # Extract visa awareness (Stage 7)
        visa = {}
        if payload.get("visa_knowledge_level"):
            visa["visa_knowledge_level"] = payload["visa_knowledge_level"]
        if payload.get("visa_concerns"):
            visa["visa_concerns"] = payload["visa_concerns"]
        if visa:
            data["visa_awareness"] = visa

        # Extract support system (Stage 8)
        support = {}
        if payload.get("family_support"):
            support["family_support"] = payload["family_support"]
        if payload.get("financial_backing"):
            support["financial_backing"] = payload["financial_backing"]
        if payload.get("guidance_received"):
            support["guidance_received"] = payload["guidance_received"]
        if support:
            data["support_system"] = support

        # Extract parent info (Stage 9)
        parent_info = {}
        if payload.get("parent_education"):
            parent_info["parent_education"] = payload["parent_education"]
        if payload.get("parent_occupation"):
            parent_info["parent_occupation"] = payload["parent_occupation"]
        if payload.get("parent_expectations"):
            parent_info["parent_expectations"] = payload["parent_expectations"]
        if parent_info:
            data["parent_info"] = parent_info

        return data

    @staticmethod
    def _format_context_string(context_data: Dict) -> str:
        """Format context data as a string for agent system prompt"""
        parts = []

        # Basic info
        parts.append(f"Name: {context_data['user_basic']['name']}")

        # Profile data
        profile = context_data.get("profile", {})
        if profile.get("degree"):
            parts.append(f"Degree: {profile['degree']}")
        if profile.get("gpa"):
            parts.append(f"GPA: {profile['gpa']}")
        if profile.get("gre_score"):
            parts.append(f"GRE Score: {profile['gre_score']}")
        if profile.get("toefl_score"):
            parts.append(f"TOEFL Score: {profile['toefl_score']}")
        elif profile.get("ielts_score"):
            parts.append(f"IELTS Score: {profile['ielts_score']}")
        if profile.get("work_experience_years"):
            parts.append(f"Work Experience: {profile['work_experience_years']} years")
            if profile.get("job_title"):
                parts.append(f"Current Role: {profile['job_title']}")

        # Intake data
        intake = context_data.get("intake", {})
        if intake.get("actor"):
            parts.append(f"User Type: {intake['actor']}")
        if intake.get("intent"):
            parts.append(f"Intent: {intake['intent']}")

        # Goals
        if intake.get("goals"):
            goals = intake["goals"]
            if isinstance(goals, dict):
                if goals.get("primary_goal"):
                    parts.append(f"Primary Goal: {goals['primary_goal']}")
                if goals.get("target_intake"):
                    parts.append(f"Target Intake: {goals['target_intake']}")
                if goals.get("target_countries"):
                    parts.append(f"Target Countries: {', '.join(goals['target_countries']) if isinstance(goals['target_countries'], list) else goals['target_countries']}")

        # Timeline
        if intake.get("timeline"):
            timeline = intake["timeline"]
            if isinstance(timeline, dict):
                if timeline.get("application_timeline"):
                    parts.append(f"Application Timeline: {timeline['application_timeline']}")
                if timeline.get("readiness_months"):
                    parts.append(f"Planning Duration: {timeline['readiness_months']} months")

        # Budget
        if intake.get("budget"):
            budget = intake["budget"]
            if isinstance(budget, dict):
                if budget.get("total_budget_range"):
                    parts.append(f"Budget: {budget['total_budget_range']}")
                if budget.get("funding_sources"):
                    parts.append(f"Funding: {', '.join(budget['funding_sources']) if isinstance(budget['funding_sources'], list) else budget['funding_sources']}")

        # Scores
        if intake.get("scores"):
            scores = intake["scores"]
            parts.append(f"Readiness Score: {scores.get('readiness', 0)}/100")
            parts.append(f"Exposure Score: {scores.get('exposure', 0)}/100")
            parts.append(f"Affordability Score: {scores.get('affordability', 0)}/100")

        return "\n".join(parts)

    @staticmethod
    def _build_welcome_message(context_data: Dict) -> Dict:
        """
        Build structured welcome message for Maya's first interaction.

        Returns dict with:
        - greeting: Warm greeting
        - summary: Natural language summary
        - key_facts: Structured list of important info
        - prompt: "How can I help you today?"
        """
        name = context_data["user_basic"]["name"]
        profile = context_data.get("profile", {})
        intake = context_data.get("intake", {})

        # Build summary
        summary_parts = []

        # Extract key info for summary
        program = None
        intake_term = None
        budget = None

        if intake.get("goals"):
            goals = intake["goals"]
            if isinstance(goals, dict):
                program = goals.get("target_programs") or profile.get("target_programs")
                intake_term = goals.get("target_intake")

        if intake.get("budget"):
            budget_data = intake["budget"]
            if isinstance(budget_data, dict):
                budget = budget_data.get("total_budget_range")

        # Build natural summary
        if program and intake_term:
            summary = f"I can see you're planning to pursue {program} for {intake_term} intake"
        elif program:
            summary = f"I can see you're planning to pursue {program}"
        else:
            summary = "I'm here to help you with your study abroad journey"

        # Build key facts list
        key_facts = []

        # Timeline
        if intake.get("timeline"):
            timeline = intake["timeline"]
            if isinstance(timeline, dict) and timeline.get("readiness_months"):
                key_facts.append(f"Timeline: {timeline['readiness_months']} months")

        # Budget
        if budget:
            key_facts.append(f"Budget: {budget}")

        # Test scores
        if profile.get("gre_score"):
            key_facts.append(f"GRE: {profile['gre_score']}")
        if profile.get("toefl_score"):
            key_facts.append(f"TOEFL: {profile['toefl_score']}")
        elif profile.get("ielts_score"):
            key_facts.append(f"IELTS: {profile['ielts_score']}")

        # Academic
        if profile.get("gpa"):
            key_facts.append(f"GPA: {profile['gpa']}/10")

        # Target universities
        if intake.get("program_fit"):
            program_fit = intake["program_fit"]
            if isinstance(program_fit, dict) and program_fit.get("university_tier_preference"):
                key_facts.append(f"Target: {program_fit['university_tier_preference']}")

        # Readiness score
        if intake.get("scores"):
            scores = intake["scores"]
            key_facts.append(f"Readiness: {scores.get('readiness', 0)}%")

        return {
            "greeting": f"Hi {name}! 👋",
            "summary": summary,
            "key_facts": key_facts,
            "prompt": "How can I help you today?",
            "completion_status": context_data["completion_status"]
        }
