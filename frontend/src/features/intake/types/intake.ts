/**
 * TypeScript types for Intake Wizard
 * Matches backend Pydantic schemas
 */

// Actor and Intent types
export type Actor = 'student' | 'parent' | 'both';
export type Intent = 'explore' | 'prepare' | 'apply';

// Degree levels
export type DegreeLevel = 'Bachelors' | 'Masters' | 'PhD';

// Countries
export const COUNTRIES = ['USA', 'UK', 'Canada', 'Australia', 'Germany', 'Ireland', 'France'] as const;
export type Country = typeof COUNTRIES[number];

// Intake periods
export const INTAKE_PERIODS = [
  'Fall 2025', 'Spring 2026', 'Fall 2026',
  'Spring 2027', 'Fall 2027', 'Not Sure'
] as const;
export type IntakePeriod = typeof INTAKE_PERIODS[number];

// Journey phases
export const JOURNEY_PHASES = [
  'Just Exploring',
  'Preparing',
  'Applying',
  'Admitted'
] as const;
export type JourneyPhase = typeof JOURNEY_PHASES[number];

// Stage 1: Hello & Goals
export interface Stage1HelloGoals {
  actor: Actor;
  intent: Intent;
  target_degree_level?: DegreeLevel;
  target_programs?: string[];
  target_countries?: Country[];
}

// Stage 2: Timeline
export interface Stage2Timeline {
  preferred_intake?: IntakePeriod;
  journey_phase?: JourneyPhase;
}

// Stage 3: Budget
export interface Stage3Budget {
  budget_min?: number;
  budget_max?: number;
  scholarship_interest?: boolean;
  loan_required?: boolean;
  has_savings?: boolean;
  loan_approved?: boolean;
}

// Stage 4: Academics
export interface Stage4Academics {
  // 12th grade (for Bachelors)
  twelfth_board?: string;
  twelfth_stream?: string;
  twelfth_year?: number;
  twelfth_percentage?: number;

  // 10th grade (optional)
  tenth_board?: string;
  tenth_year?: number;
  tenth_percentage?: number;

  // Undergraduate (for Masters/PhD)
  ug_degree?: string;
  ug_specialization?: string;
  ug_university?: string;
  ug_year_of_completion?: number;
  ug_gpa?: number;
  ug_gpa_scale?: '4.0' | '10.0';
  ug_backlogs?: number;
  ug_gap_years?: number;

  // Postgraduate (for PhD)
  pg_degree?: string;
  pg_specialization?: string;
  pg_university?: string;
  pg_year_of_completion?: number;
  pg_gpa?: number;

  // English proficiency
  ielts_overall?: number;
  ielts_listening?: number;
  ielts_reading?: number;
  ielts_writing?: number;
  ielts_speaking?: number;
  ielts_test_date?: string;

  toefl_total?: number;
  toefl_reading?: number;
  toefl_listening?: number;
  toefl_speaking?: number;
  toefl_writing?: number;
  toefl_test_date?: string;

  pte_overall?: number;
  pte_test_date?: string;

  // Graduate tests
  gre_verbal?: number;
  gre_quant?: number;
  gre_awa?: number;
  gre_total?: number;
  gre_test_date?: string;

  gmat_total?: number;
  gmat_test_date?: string;
}

// Stage 5: Program Fit
export interface Stage5ProgramFit {
  research_interests?: string[];
  career_goals?: string;
  work_experience?: boolean;
  work_years?: number;
  company_name?: string;
  job_title?: string;
}

// Stage 6: Documents
export interface Stage6Documents {
  has_passport?: boolean;
  passport_expiry?: string;
  has_transcripts?: boolean;
  has_lor_writers?: boolean;
  lor_count?: number;
  has_sop_draft?: boolean;
  has_resume?: boolean;
}

// Stage 7: Visa
export interface Stage7Visa {
  visa_status?: 'not_started' | 'preparing' | 'booked' | 'approved' | 'rejected';
  visa_interview_date?: string;
  visa_country?: Country;
}

// Stage 8: Support
export interface Stage8Support {
  test_prep_needed?: boolean;
  counseling_needed?: boolean;
  sop_review_needed?: boolean;
  mock_interview_needed?: boolean;
}

// Stage 9: Parent View (conditional)
export interface Stage9ParentView {
  parent_name?: string;
  parent_email?: string;
  parent_phone?: string;
  parent_concerns?: string;
  financial_support_confirmed?: boolean;
}

// Stage 10: Commit
export interface Stage10Commit {
  terms_accepted: boolean;
  marketing_consent?: boolean;
  profile_visibility?: 'public' | 'private';
}

// Complete intake session payload
export interface IntakeSessionPayload extends
  Stage1HelloGoals,
  Stage2Timeline,
  Stage3Budget,
  Stage4Academics,
  Stage5ProgramFit,
  Stage6Documents,
  Stage7Visa,
  Stage8Support,
  Stage9ParentView,
  Stage10Commit {}

// Scores
export interface IntakeScores {
  exposure: number;      // 0-10
  readiness: number;     // 0-100
  affordability: number; // 0-100
  updated_at?: string;
}

// Task
export interface IntakeTask {
  id?: string;
  session_id?: string;
  title: string;
  description: string;
  category: string;
  priority: 'high' | 'medium' | 'low';
  due_date?: string;
  dependencies: string[];
  completed: boolean;
  created_at?: string;
}

// Intake Session (from backend)
export interface IntakeSession {
  id: string;
  user_id: string;
  actor: Actor;
  intent: Intent;
  stage_pointer: number; // 1-10
  payload: IntakeSessionPayload;
  scores: IntakeScores;
  flags: Record<string, any>;
  created_at: string;
  updated_at: string;
  completed_at?: string;
}

// API request/response types
export interface CreateSessionRequest {
  actor: Actor;
  intent: Intent;
}

export interface UpdateSessionRequest {
  payload?: Partial<IntakeSessionPayload>;
  stage_pointer?: number;
}

export interface SubmitSessionRequest {
  confirm: boolean;
}

export interface SubmitSessionResponse {
  message: string;
  profile_id: string;
  tasks_generated: number;
  scores: IntakeScores;
}

// Wizard navigation
export interface WizardStep {
  stage: number;
  title: string;
  description: string;
  component: React.ComponentType;
  isConditional?: boolean;
  condition?: (payload: IntakeSessionPayload) => boolean;
}
