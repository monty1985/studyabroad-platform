/**
 * Profile TypeScript Interfaces
 * Mirrors the backend Pydantic schemas for type safety
 */

// ===== PROFILE DATA TYPES =====

export interface UserProfile {
  // Metadata
  id: string
  user_id: string
  profile_completion_percentage: number
  created_at: string
  updated_at: string

  // Basic Information
  date_of_birth: string | null
  current_city: string | null
  current_state: string | null
  current_country: string

  // Education - 10th Standard
  tenth_board: string | null
  tenth_year: number | null
  tenth_percentage: number | null

  // Education - 12th Standard
  twelfth_board: string | null
  twelfth_stream: string | null
  twelfth_year: number | null
  twelfth_percentage: number | null

  // Education - Undergraduate
  ug_degree: string | null
  ug_specialization: string | null
  ug_university: string | null
  ug_year_of_completion: number | null
  ug_gpa: number | null
  ug_backlogs: number
  ug_gap_years: number

  // Education - Postgraduate
  pg_degree: string | null
  pg_specialization: string | null
  pg_university: string | null
  pg_year_of_completion: number | null
  pg_gpa: number | null

  // Test Scores - IELTS
  ielts_overall: number | null
  ielts_listening: number | null
  ielts_reading: number | null
  ielts_writing: number | null
  ielts_speaking: number | null
  ielts_test_date: string | null

  // Test Scores - TOEFL
  toefl_total: number | null
  toefl_reading: number | null
  toefl_listening: number | null
  toefl_speaking: number | null
  toefl_writing: number | null
  toefl_test_date: string | null

  // Test Scores - PTE
  pte_overall: number | null
  pte_test_date: string | null

  // Test Scores - GRE
  gre_verbal: number | null
  gre_quant: number | null
  gre_awa: number | null
  gre_total: number | null
  gre_test_date: string | null

  // Test Scores - GMAT
  gmat_total: number | null
  gmat_test_date: string | null

  // Work Experience
  is_working: boolean
  company_name: string | null
  job_title: string | null
  work_start_date: string | null
  work_end_date: string | null
  work_years: number
  work_relevant: boolean

  // Study Abroad Preferences
  target_countries: string[] | null
  target_degree_level: string | null
  target_programs: string[] | null
  preferred_intake: string | null
  budget_min: number | null
  budget_max: number | null
  scholarship_interest: boolean
  loan_required: boolean

  // Journey Tracking
  journey_phase: JourneyPhase
}

// ===== UPDATE PROFILE TYPE =====
// All fields optional for partial updates
export type ProfileUpdate = Partial<Omit<UserProfile, 'id' | 'user_id' | 'profile_completion_percentage' | 'created_at' | 'updated_at'>>

// ===== PROFILE COMPLETION TYPE =====
export interface ProfileCompletion {
  completion_percentage: number
  missing_required_fields: string[]
  missing_optional_fields: string[]
  filled_fields_count: number
  total_fields_count: number
}

// ===== ENUMS & CONSTANTS =====

export type JourneyPhase =
  | 'exploration'
  | 'preparation'
  | 'shortlisting'
  | 'application'
  | 'offer'
  | 'visa'
  | 'pre_departure'
  | 'post_arrival'

export type DegreeLevel = 'Undergraduate' | 'Masters' | 'PhD'

export type EducationStream = 'Science' | 'Commerce' | 'Arts'

export type EducationBoard = 'CBSE' | 'ICSE' | 'State' | 'IB' | 'Other'

// ===== FORM-SPECIFIC TYPES =====

// Basic info form
export interface BasicInfoForm {
  date_of_birth: string | null
  current_city: string | null
  current_state: string | null
  current_country: string
}

// Education form (10th & 12th)
export interface SchoolEducationForm {
  tenth_board: string | null
  tenth_year: number | null
  tenth_percentage: number | null
  twelfth_board: string | null
  twelfth_stream: string | null
  twelfth_year: number | null
  twelfth_percentage: number | null
}

// Undergraduate form
export interface UndergraduateForm {
  ug_degree: string | null
  ug_specialization: string | null
  ug_university: string | null
  ug_year_of_completion: number | null
  ug_gpa: number | null
  ug_backlogs: number
  ug_gap_years: number
}

// Postgraduate form
export interface PostgraduateForm {
  pg_degree: string | null
  pg_specialization: string | null
  pg_university: string | null
  pg_year_of_completion: number | null
  pg_gpa: number | null
}

// Test scores form
export interface TestScoresForm {
  // IELTS
  ielts_overall: number | null
  ielts_listening: number | null
  ielts_reading: number | null
  ielts_writing: number | null
  ielts_speaking: number | null
  ielts_test_date: string | null
  // TOEFL
  toefl_total: number | null
  toefl_reading: number | null
  toefl_listening: number | null
  toefl_speaking: number | null
  toefl_writing: number | null
  toefl_test_date: string | null
  // PTE
  pte_overall: number | null
  pte_test_date: string | null
  // GRE
  gre_verbal: number | null
  gre_quant: number | null
  gre_awa: number | null
  gre_total: number | null
  gre_test_date: string | null
  // GMAT
  gmat_total: number | null
  gmat_test_date: string | null
}

// Work experience form
export interface WorkExperienceForm {
  is_working: boolean
  company_name: string | null
  job_title: string | null
  work_start_date: string | null
  work_end_date: string | null
  work_years: number
  work_relevant: boolean
}

// Preferences form
export interface PreferencesForm {
  target_countries: string[] | null
  target_degree_level: string | null
  target_programs: string[] | null
  preferred_intake: string | null
  budget_min: number | null
  budget_max: number | null
  scholarship_interest: boolean
  loan_required: boolean
}

// ===== VALIDATION CONSTANTS =====

export const VALIDATION_RULES = {
  percentage: { min: 0, max: 100 },
  gpa: { min: 0, max: 10 },
  ielts: { min: 0, max: 9 },
  toefl: { min: 0, max: 120, section: { min: 0, max: 30 } },
  pte: { min: 10, max: 90 },
  gre: {
    verbal: { min: 130, max: 170 },
    quant: { min: 130, max: 170 },
    awa: { min: 0, max: 6 },
    total: { min: 260, max: 340 }
  },
  gmat: { min: 200, max: 800 }
} as const

// ===== UTILITY TYPES =====

// Helper type for form steps
export type ProfileFormStep =
  | 'basic_info'
  | 'school_education'
  | 'undergraduate'
  | 'postgraduate'
  | 'test_scores'
  | 'work_experience'
  | 'preferences'
