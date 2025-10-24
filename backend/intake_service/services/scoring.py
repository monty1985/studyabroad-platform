"""
Scoring service for intake wizard

Calculates three key scores:
1. Exposure Score (0-10): Familiarity with study abroad process
2. Readiness Score (0-100): Completion of preparatory steps
3. Affordability Score (0-100): Financial readiness
"""

from typing import Dict, Any


def calculate_exposure_score(payload: Dict[str, Any]) -> float:
    """
    Calculate exposure score (0-10) based on user's familiarity with study abroad process.

    Higher score = more familiar/experienced with the process

    Scoring breakdown:
    - Has researched specific programs: +2
    - Has test scores (IELTS/TOEFL/GRE): +3
    - Has shortlisted universities (3+): +2
    - Has previous counseling experience: +2
    - Is reapplicant: +1

    Args:
        payload: User's intake session payload

    Returns:
        Score from 0-10
    """
    score = 0

    # Has researched programs (+2)
    target_programs = payload.get('target_programs', [])
    if target_programs and len(target_programs) > 0:
        score += 2

    # Has test scores (+3)
    has_english_test = (
        payload.get('ielts_overall') or
        payload.get('toefl_total') or
        payload.get('pte_overall')
    )
    has_aptitude_test = (
        payload.get('gre_total') or
        payload.get('gmat_total')
    )
    if has_english_test or has_aptitude_test:
        score += 3

    # Has shortlisted universities (+2)
    shortlisted = payload.get('shortlisted_universities', [])
    if shortlisted and len(shortlisted) >= 3:
        score += 2

    # Has engaged with counselors before (+2)
    if payload.get('previous_counseling'):
        score += 2

    # Has applied before / is reapplicant (+1)
    if payload.get('is_reapplicant'):
        score += 1

    return min(score, 10)


def calculate_readiness_score(payload: Dict[str, Any], intent: str) -> float:
    """
    Calculate readiness score (0-100) based on completion of preparatory steps.

    Score is weighted by intent:
    - explore: capped at 30%
    - prepare: capped at 60%
    - apply: full 100%

    Checklist items:
    - Has passport: 10 points
    - Has English test (IELTS/TOEFL/PTE): 20 points
    - Has aptitude test (GRE/GMAT if required): 15 points
    - Has transcripts ready: 10 points
    - Has LOR writers identified: 10 points
    - Has SOP draft: 15 points
    - Has university shortlist: 10 points
    - Has financial plan: 10 points

    Args:
        payload: User's intake session payload
        intent: User's intent (explore, prepare, apply)

    Returns:
        Score from 0-100
    """
    score = 0

    # Has passport (10 points)
    if payload.get('has_passport'):
        score += 10

    # Has English test (20 points)
    has_english_test = (
        payload.get('ielts_overall') or
        payload.get('toefl_total') or
        payload.get('pte_overall')
    )
    if has_english_test:
        score += 20

    # Has GRE/GMAT if required (15 points)
    target_degree = payload.get('target_degree_level', '')
    requires_aptitude = target_degree in ['Masters', 'PhD', 'MBA']

    if requires_aptitude:
        has_aptitude_test = (
            payload.get('gre_total') or
            payload.get('gmat_total')
        )
        if has_aptitude_test:
            score += 15
    else:
        # If not required, give full points
        score += 15

    # Has transcripts (10 points)
    if payload.get('has_transcripts'):
        score += 10

    # Has LOR writers identified (10 points)
    if payload.get('has_lor_writers'):
        score += 10

    # Has SOP draft (15 points)
    if payload.get('has_sop_draft'):
        score += 15

    # Has university shortlist (10 points)
    shortlisted = payload.get('shortlisted_universities', [])
    if shortlisted and len(shortlisted) >= 3:
        score += 10

    # Has financial plan (10 points)
    has_financial_plan = (
        payload.get('budget_max') and
        payload.get('budget_max') > 0
    )
    if has_financial_plan:
        score += 10

    # Adjust by intent
    if intent == 'explore':
        return min(score, 30)
    elif intent == 'prepare':
        return min(score, 60)
    else:  # apply
        return min(score, 100)


def calculate_affordability_score(payload: Dict[str, Any]) -> float:
    """
    Calculate affordability score (0-100) based on financial readiness.

    Score based on:
    - Budget vs. average country costs (base score)
    - Scholarship interest: +10 points
    - Loan approval/availability: +15 points
    - Has savings: +10 points

    Args:
        payload: User's intake session payload

    Returns:
        Score from 0-100
    """
    # Average annual costs by country (in USD)
    COUNTRY_COSTS = {
        'USA': 60000,
        'UK': 40000,
        'Canada': 35000,
        'Germany': 15000,
        'Australia': 45000,
        'Ireland': 35000,
        'New Zealand': 30000,
        'Singapore': 40000,
    }

    budget_max = payload.get('budget_max', 0)
    target_countries = payload.get('target_countries', [])

    if not target_countries or budget_max <= 0:
        return 0

    # Calculate average cost for selected countries
    total_cost = 0
    for country in target_countries:
        total_cost += COUNTRY_COSTS.get(country, 50000)  # Default $50k if country not in list

    avg_required = total_cost / len(target_countries)

    # Base score: budget as percentage of required amount
    if avg_required > 0:
        budget_ratio = (budget_max / avg_required) * 100
    else:
        budget_ratio = 0

    # Cap base score at 65% (remaining 35% comes from funding sources)
    base_score = min(budget_ratio, 65)

    # Boost for funding sources
    funding_boost = 0

    if payload.get('scholarship_interest'):
        funding_boost += 10

    if payload.get('loan_approved') or payload.get('loan_required'):
        funding_boost += 15

    if payload.get('has_savings'):
        funding_boost += 10

    total_score = base_score + funding_boost

    return min(total_score, 100)
