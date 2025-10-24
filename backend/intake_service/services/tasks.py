"""
Task generation service for intake wizard

Generates personalized task lists based on user profile.
Tasks include passport application, test registration, document preparation, etc.
"""

from typing import List, Dict, Any, Callable
from datetime import datetime, timedelta
from intake_service.models import IntakeTask, IntakeSession


# Task template definition
class TaskTemplate:
    """Template for generating tasks"""

    def __init__(
        self,
        title: str,
        description: str,
        category: str,
        priority: str,
        duration_days: int,
        dependencies: List[str],
        trigger_fn: Callable[[Dict[str, Any]], bool]
    ):
        self.title = title
        self.description = description
        self.category = category
        self.priority = priority
        self.duration_days = duration_days
        self.dependencies = dependencies
        self.trigger_fn = trigger_fn


# Task Templates Library
TASK_TEMPLATES = {
    'passport_application': TaskTemplate(
        title='Apply for Passport',
        description='Visit nearest Passport Seva Kendra with required documents (Aadhaar, birth certificate, address proof)',
        category='document',
        priority='high',
        duration_days=30,
        dependencies=[],
        trigger_fn=lambda p: not p.get('has_passport')
    ),

    'ielts_registration': TaskTemplate(
        title='Register for IELTS Exam',
        description='Book IELTS test date at least 60 days before application deadline. Choose Academic module.',
        category='test',
        priority='high',
        duration_days=45,
        dependencies=['passport_application'],
        trigger_fn=lambda p: (
            not p.get('ielts_overall') and
            ('UK' in p.get('target_countries', []) or 'Canada' in p.get('target_countries', []) or 'Australia' in p.get('target_countries', []))
        )
    ),

    'toefl_registration': TaskTemplate(
        title='Register for TOEFL Exam',
        description='Book TOEFL iBT test date. Requires valid passport for registration.',
        category='test',
        priority='high',
        duration_days=45,
        dependencies=['passport_application'],
        trigger_fn=lambda p: (
            not p.get('toefl_total') and
            'USA' in p.get('target_countries', [])
        )
    ),

    'gre_preparation': TaskTemplate(
        title='Prepare for GRE Exam',
        description='Complete GRE preparation (Verbal, Quant, AWA sections) and schedule test date',
        category='test',
        priority='high',
        duration_days=90,
        dependencies=[],
        trigger_fn=lambda p: (
            not p.get('gre_total') and
            p.get('target_degree_level') in ['Masters', 'PhD']
        )
    ),

    'gmat_preparation': TaskTemplate(
        title='Prepare for GMAT Exam',
        description='Complete GMAT preparation and schedule test. Focus on Quant, Verbal, IR, AWA sections.',
        category='test',
        priority='high',
        duration_days=90,
        dependencies=[],
        trigger_fn=lambda p: (
            not p.get('gmat_total') and
            p.get('target_degree_level') == 'MBA'
        )
    ),

    'request_transcripts': TaskTemplate(
        title='Request Official Transcripts',
        description='Contact your university registrar to request official sealed transcripts',
        category='document',
        priority='medium',
        duration_days=21,
        dependencies=[],
        trigger_fn=lambda p: not p.get('has_transcripts')
    ),

    'identify_lor_writers': TaskTemplate(
        title='Identify Letter of Recommendation Writers',
        description='Identify 3 professors/managers who can write strong LORs. Brief them on your goals.',
        category='application',
        priority='medium',
        duration_days=14,
        dependencies=[],
        trigger_fn=lambda p: not p.get('has_lor_writers')
    ),

    'draft_sop': TaskTemplate(
        title='Draft Statement of Purpose',
        description='Write first draft of SOP highlighting academic background, goals, and why this program',
        category='application',
        priority='medium',
        duration_days=21,
        dependencies=[],
        trigger_fn=lambda p: not p.get('has_sop_draft')
    ),

    'shortlist_universities': TaskTemplate(
        title='Shortlist 10-12 Universities',
        description='Research and shortlist universities based on program fit, ranking, location, and budget',
        category='application',
        priority='medium',
        duration_days=14,
        dependencies=[],
        trigger_fn=lambda p: (
            not p.get('shortlisted_universities') or
            len(p.get('shortlisted_universities', [])) < 5
        )
    ),

    'financial_documentation': TaskTemplate(
        title='Prepare Financial Documents',
        description='Gather bank statements, affidavit of support, loan approval letters, scholarship letters',
        category='document',
        priority='medium',
        duration_days=30,
        dependencies=[],
        trigger_fn=lambda p: not p.get('has_financial_docs')
    ),

    'aps_certificate': TaskTemplate(
        title='Apply for APS Certificate',
        description='Required for Indian students applying to Germany. Apply through APS India office.',
        category='document',
        priority='high',
        duration_days=90,
        dependencies=['request_transcripts'],
        trigger_fn=lambda p: (
            'Germany' in p.get('target_countries', []) and
            not p.get('has_aps_certificate')
        )
    ),

    'tb_test': TaskTemplate(
        title='Complete TB Test',
        description='Required for UK visa. Get tested at approved clinic and obtain certificate.',
        category='document',
        priority='medium',
        duration_days=7,
        dependencies=[],
        trigger_fn=lambda p: (
            'UK' in p.get('target_countries', []) and
            not p.get('has_tb_test')
        )
    ),

    'health_insurance': TaskTemplate(
        title='Research Health Insurance Options',
        description='Compare university-provided vs. private health insurance plans',
        category='visa',
        priority='low',
        duration_days=14,
        dependencies=[],
        trigger_fn=lambda p: (
            p.get('intent') == 'apply' and
            not p.get('has_health_insurance')
        )
    ),

    'counseling_consultation': TaskTemplate(
        title='Schedule Counseling Session',
        description='Book consultation with study abroad counselor for personalized guidance',
        category='application',
        priority='low',
        duration_days=7,
        dependencies=[],
        trigger_fn=lambda p: p.get('needs_counseling')
    ),

    'test_prep_enrollment': TaskTemplate(
        title='Enroll in Test Prep Course',
        description='Join coaching for IELTS/TOEFL/GRE/GMAT as per your requirements',
        category='test',
        priority='medium',
        duration_days=14,
        dependencies=[],
        trigger_fn=lambda p: (
            p.get('needs_ielts_prep') or
            p.get('needs_toefl_prep') or
            p.get('needs_gre_prep') or
            p.get('needs_gmat_prep')
        )
    ),
}


def generate_tasks(session: IntakeSession) -> List[IntakeTask]:
    """
    Generate personalized task list based on intake session profile.

    Tasks are generated based on:
    - Missing documents/requirements
    - Target countries (country-specific requirements)
    - Timeline (due dates calculated from preferred intake)
    - Dependencies between tasks

    Args:
        session: IntakeSession with user profile data

    Returns:
        List of IntakeTask objects ready to be added to database
    """
    payload = session.payload
    tasks = []

    # Calculate application deadline from preferred intake
    preferred_intake = payload.get('preferred_intake', '')
    deadline = _calculate_deadline(preferred_intake)

    # Track generated task IDs for dependency resolution
    task_id_map = {}

    # Generate tasks based on templates
    for task_key, template in TASK_TEMPLATES.items():
        # Check if task should be generated
        if template.trigger_fn(payload):
            # Calculate due date (working backwards from deadline)
            due_date = deadline - timedelta(days=template.duration_days)

            # Create task
            task = IntakeTask(
                session_id=session.id,
                title=template.title,
                description=template.description,
                category=template.category,
                priority=template.priority,
                due_date=due_date,
                dependencies=[],  # Will be resolved after all tasks created
                completed=False
            )

            tasks.append(task)
            task_id_map[task_key] = task

    # Resolve dependencies (replace task keys with actual task objects)
    for task_key, template in TASK_TEMPLATES.items():
        if task_key in task_id_map:
            task = task_id_map[task_key]
            # Map dependency keys to task IDs
            dep_ids = []
            for dep_key in template.dependencies:
                if dep_key in task_id_map:
                    dep_task = task_id_map[dep_key]
                    dep_ids.append(str(dep_task.id) if hasattr(dep_task, 'id') else dep_key)
            task.dependencies = dep_ids

    # Sort tasks by due date (earliest first)
    tasks.sort(key=lambda t: t.due_date if t.due_date else datetime.now().date())

    return tasks


def _calculate_deadline(preferred_intake: str) -> datetime.date:
    """
    Calculate application deadline from preferred intake.

    Intake format: "Season YYYY" (e.g., "Fall 2025")

    Typical deadlines:
    - Fall intake: January 15 of the same year
    - Spring intake: September 1 of previous year
    - Summer intake: February 1 of the same year

    Args:
        preferred_intake: String in format "Season YYYY"

    Returns:
        Deadline date
    """
    if not preferred_intake:
        # Default to 6 months from now
        return (datetime.now() + timedelta(days=180)).date()

    try:
        parts = preferred_intake.split()
        if len(parts) != 2:
            return (datetime.now() + timedelta(days=180)).date()

        season, year = parts
        year = int(year)

        # Calculate deadline based on season
        if season.lower() == 'fall':
            # Fall intake: deadline January 15
            deadline = datetime(year, 1, 15).date()
        elif season.lower() == 'spring':
            # Spring intake: deadline September 1 (previous year)
            deadline = datetime(year, 9, 1).date()
        elif season.lower() == 'summer':
            # Summer intake: deadline February 1
            deadline = datetime(year, 2, 1).date()
        else:
            # Default: 6 months from now
            deadline = (datetime.now() + timedelta(days=180)).date()

        # If deadline is in the past, use current date + 6 months
        if deadline < datetime.now().date():
            deadline = (datetime.now() + timedelta(days=180)).date()

        return deadline

    except (ValueError, AttributeError):
        # If parsing fails, default to 6 months from now
        return (datetime.now() + timedelta(days=180)).date()
