# TurboTax-Style Intake Wizard - Implementation Plan

**Project**: StudyAbroad.com Intake Wizard
**Created**: January 2025
**Status**: Approved - Ready for Implementation
**Duration**: 7 weeks (34 days)

---

## 🎯 Overview

Create a **new parallel intake service** alongside the existing AI onboarding (Maya chat). Users will choose between:
- **AI Chat Onboarding** (existing) - Conversational, quick, guided by Maya
- **Guided Wizard** (new) - Structured 10-stage form with scoring, tasks, and adaptive branching

## 📦 Scope

### ✅ Included in Implementation
- **All 10 stages**: Hello & Goals → Timeline → Budget → Academics → Program Fit → Documents → Visa → Support → Parent View → Commit
- **Scoring system**: Real-time Exposure (0-10), Readiness (0-100), Affordability (0-100) scores
- **Task generation**: Automated checklist based on profile (passport, tests, documents, etc.)
- **Auto-save**: Progress saved automatically every 2 seconds
- **Adaptive branching**: Show/hide stages based on actor (student/parent), intent (explore/prepare/apply), and country
- **Accessibility**: WCAG 2.1 AA compliant, mobile-responsive (360px+)

### ❌ Not Included (Future Enhancements)
- Email magic links (auto-save only)
- WhatsApp integration
- Payment tier integration
- Data migration from existing profiles

---

## 🗂️ Architecture

### New Microservice Structure
```
/backend/intake_service/         # NEW - Completely separate service
├── __init__.py
├── models.py                    # IntakeSession, Task models
├── schemas.py                   # Pydantic validation schemas
├── api.py                       # FastAPI routes
├── services/
│   ├── scoring.py              # Calculate scores
│   ├── tasks.py                # Generate task lists
│   ├── branching.py            # Adaptive stage logic
│   └── country_gates.py        # Compliance checks
└── tests/
    ├── test_scoring.py
    ├── test_tasks.py
    └── test_branching.py

/frontend/src/features/intake/   # NEW - Feature-based structure
├── pages/
│   └── IntakeWizardPage.tsx
├── components/
│   ├── WizardShell.tsx
│   ├── StageRouter.tsx
│   ├── ScoreCard.tsx
│   ├── TaskList.tsx
│   └── stages/                  # 10 stage components
├── hooks/
│   ├── useIntakeSession.ts
│   └── useAutoSave.ts
├── store/
│   └── intakeStore.ts           # Zustand with persistence
└── schemas/
    └── validationSchemas.ts     # Zod schemas
```

---

## 📊 Database Schema

### New Tables (PostgreSQL)

```sql
-- Intake sessions
CREATE TABLE intake_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  stage_pointer INTEGER DEFAULT 1,
  actor VARCHAR(10) CHECK (actor IN ('student', 'parent', 'both')),
  intent VARCHAR(10) CHECK (intent IN ('explore', 'prepare', 'apply')),
  payload JSONB NOT NULL DEFAULT '{}',
  scores JSONB DEFAULT '{"exposure": 0, "readiness": 0, "affordability": 0}',
  flags JSONB DEFAULT '{}',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  completed_at TIMESTAMP
);

-- Generated tasks
CREATE TABLE intake_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID REFERENCES intake_sessions(id) ON DELETE CASCADE,
  title VARCHAR(200) NOT NULL,
  description TEXT,
  category VARCHAR(50),
  priority VARCHAR(10) CHECK (priority IN ('high', 'medium', 'low')),
  due_date DATE,
  dependencies JSONB DEFAULT '[]',
  completed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_intake_sessions_user ON intake_sessions(user_id);
CREATE INDEX idx_intake_tasks_session ON intake_tasks(session_id);
```

---

## 🛣️ Implementation Phases

### **Phase 1: Backend Foundation (Days 1-5)**
**Objective**: Create intake service infrastructure

**Tasks**:
- Create `intake_service/` directory structure
- Database migrations for `intake_sessions` and `intake_tasks` tables
- Pydantic schemas for all 10 stages
- Base API routes: `POST /intake/sessions`, `PATCH /intake/sessions/:id`, `GET /intake/sessions/:id`
- Auto-save endpoint with debounce handling

**Deliverables**:
- ✅ Working API endpoints
- ✅ Database tables created
- ✅ Swagger docs available at `/docs`

**Files Created**:
- `/backend/intake_service/__init__.py`
- `/backend/intake_service/models.py` (~80 lines)
- `/backend/intake_service/schemas.py` (~300 lines)
- `/backend/intake_service/api.py` (~250 lines)
- `/backend/migrations/versions/xxx_create_intake_sessions.py` (~50 lines)
- `/backend/migrations/versions/xxx_create_intake_tasks.py` (~40 lines)

---

### **Phase 2: Scoring System (Days 6-7)**
**Objective**: Implement real-time scoring calculations

**Tasks**:
- Implement `/intake_service/services/scoring.py`
- Calculate Exposure score (0-10) based on familiarity indicators
- Calculate Readiness score (0-100) based on completion checklist
- Calculate Affordability score (0-100) based on budget vs. avg costs
- Real-time score updates on every payload change

**Deliverables**:
- ✅ Unit tests for all scoring functions
- ✅ Score calculation endpoint: `GET /intake/sessions/:id/scores`

**Files Created**:
- `/backend/intake_service/services/__init__.py`
- `/backend/intake_service/services/scoring.py` (~180 lines)
- `/backend/intake_service/tests/test_scoring.py` (~120 lines)

**Scoring Algorithms**:

**Exposure Score (0-10)**:
```python
def calculate_exposure_score(payload: dict) -> int:
    score = 0
    if payload.get('target_programs'): score += 2
    if payload.get('ielts_overall') or payload.get('toefl_total'): score += 3
    if payload.get('shortlisted_universities', []) >= 3: score += 2
    if payload.get('previous_counseling'): score += 2
    if payload.get('is_reapplicant'): score += 1
    return min(score, 10)
```

**Readiness Score (0-100)**:
```python
def calculate_readiness_score(payload: dict, intent: str) -> int:
    checklist = {
        'has_passport': 10,
        'has_english_test': 20,
        'has_gre_gmat': 15,
        'has_transcripts': 10,
        'has_lor_writers': 10,
        'has_sop_draft': 15,
        'has_shortlist': 10,
        'has_financial_plan': 10,
    }
    total = sum(weight for item, weight in checklist.items() if payload.get(item))

    # Adjust by intent
    if intent == 'explore': return min(total, 30)
    elif intent == 'prepare': return min(total, 60)
    else: return total  # apply
```

**Affordability Score (0-100)**:
```python
def calculate_affordability_score(payload: dict) -> int:
    budget = payload.get('budget_max', 0)
    target_countries = payload.get('target_countries', [])

    avg_costs = {'USA': 60000, 'UK': 40000, 'Canada': 35000, 'Germany': 15000, 'Australia': 45000}
    avg_required = sum(avg_costs.get(c, 50000) for c in target_countries) / len(target_countries)

    budget_ratio = (budget / avg_required) * 100

    # Boost for funding sources
    funding_boost = sum([
        payload.get('scholarship_interest', False) * 10,
        payload.get('loan_approved', False) * 15,
        payload.get('has_savings', False) * 10
    ])

    return min(budget_ratio + funding_boost, 100)
```

---

### **Phase 3: Task Generation Engine (Days 8-9)**
**Objective**: Automated task list creation based on profile

**Tasks**:
- Implement `/intake_service/services/tasks.py`
- 15+ task templates (passport, IELTS, GRE, transcripts, LORs, SOP, etc.)
- Dependency resolution (e.g., passport required before IELTS registration)
- Timeline calculation based on preferred intake
- Priority assignment (high/medium/low)

**Deliverables**:
- ✅ Task generation on session update
- ✅ API endpoint: `GET /intake/sessions/:id/tasks`
- ✅ Unit tests for task templates

**Files Created**:
- `/backend/intake_service/services/tasks.py` (~300 lines)
- `/backend/intake_service/tests/test_tasks.py` (~100 lines)

**Task Templates**:
```python
TASK_TEMPLATES = {
    'passport_application': {
        'title': 'Apply for Passport',
        'description': 'Visit nearest Passport Seva Kendra with documents',
        'category': 'document',
        'priority': 'high',
        'duration_days': 21,
        'dependencies': [],
        'triggers': lambda p: not p.get('has_passport'),
    },
    'ielts_registration': {
        'title': 'Register for IELTS Exam',
        'description': 'Book IELTS test date at least 60 days before deadline',
        'category': 'test',
        'priority': 'high',
        'duration_days': 30,
        'dependencies': ['passport_application'],
        'triggers': lambda p: not p.get('ielts_overall') and 'UK' in p.get('target_countries', []),
    },
    'gre_preparation': {
        'title': 'Prepare for GRE',
        'description': 'Complete GRE preparation and schedule test',
        'category': 'test',
        'priority': 'medium',
        'duration_days': 90,
        'dependencies': [],
        'triggers': lambda p: not p.get('gre_total') and p.get('target_degree_level') in ['Masters', 'PhD'],
    },
    # ... 12+ more templates
}
```

---

### **Phase 4: Adaptive Branching Logic (Days 10-11)**
**Objective**: Conditional stage visibility and country compliance

**Tasks**:
- Implement `/intake_service/services/branching.py`
- Stage visibility rules:
  - Stage 9 (Parent View) only if `actor = 'parent' | 'both'`
  - Stage 6 (Documents) only if `intent = 'prepare' | 'apply'`
  - Stage 7 (Visa) only if `intent = 'apply'`
- Country-specific compliance gates (US, UK, Germany, Australia)
- Blocking modals for missing requirements (e.g., passport for USA)

**Deliverables**:
- ✅ `shouldShowStage()` function
- ✅ Country gate checks
- ✅ Unit tests for branching scenarios

**Files Created**:
- `/backend/intake_service/services/branching.py` (~120 lines)
- `/backend/intake_service/services/country_gates.py` (~150 lines)
- `/backend/intake_service/tests/test_branching.py` (~80 lines)

**Branching Logic**:
```python
class BranchingEngine:
    def should_show_stage(self, session: IntakeSession, stage: int) -> bool:
        rules = {
            9: lambda s: s.actor in ['parent', 'both'],  # Parent View
            6: lambda s: s.intent in ['prepare', 'apply'],  # Documents
            7: lambda s: s.intent == 'apply' and len(s.payload.get('target_countries', [])) > 0,  # Visa
        }
        return rules.get(stage, lambda s: True)(session)
```

**Country Gates**:
```python
COUNTRY_GATES = {
    'USA': {
        'requires_passport': True,
        'min_toefl': 79,
        'min_ielts': 6.5,
        'warning_message': 'US requires valid passport before F-1 visa application'
    },
    'UK': {
        'requires_passport': True,
        'min_ielts': 6.0,
        'requires_tb_test': True,
    },
    'Germany': {
        'requires_aps_certificate': True,
        'language_test': 'optional',
    },
    'Australia': {
        'requires_passport': True,
        'min_ielts': 6.5,
        'requires_health_insurance': True,
    }
}
```

---

### **Phase 5: Frontend Stages 1-5 (Days 12-16)**
**Objective**: Create first half of wizard with React Hook Form + Zod

**Stages**:

**Stage 1: Hello & Goals** (~220 lines)
- Actor selection (student/parent/both)
- Intent (explore/prepare/apply)
- Target degree, programs, countries
- Preferred intake

**Stage 2: Timeline** (~150 lines)
- Application deadlines
- Test completion dates
- Current journey phase

**Stage 3: Budget** (~180 lines)
- Min/max annual budget
- Scholarship interest
- Loan requirement
- Savings availability

**Stage 4: Academics** (~300 lines)
- Conditional forms based on degree level:
  - Bachelors applicants: 12th grade details
  - Masters applicants: UG details
  - PhD applicants: UG + PG details
- GPA validation with scale (4.0 or 10.0)
- Backlog tracking

**Stage 5: Program Fit** (~170 lines)
- Research interests (for PhD)
- Career goals
- Preferred specializations
- University shortlist (optional)

**Deliverables**:
- ✅ 5 fully functional stage components
- ✅ Zod validation schemas
- ✅ Field-level error messages
- ✅ Auto-save integration

**Files Created**:
- `/frontend/src/features/intake/components/stages/Stage1HelloGoals.tsx`
- `/frontend/src/features/intake/components/stages/Stage2Timeline.tsx`
- `/frontend/src/features/intake/components/stages/Stage3Budget.tsx`
- `/frontend/src/features/intake/components/stages/Stage4Academics.tsx`
- `/frontend/src/features/intake/components/stages/Stage5ProgramFit.tsx`

---

### **Phase 6: Frontend Stages 6-10 (Days 17-20)**
**Objective**: Create second half of wizard with advanced features

**Stages**:

**Stage 6: Documents** (~160 lines)
- Passport availability
- Transcript status
- LOR writers identified
- SOP draft status

**Stage 7: Visa** (~190 lines)
- Country-specific requirements
- Financial documentation
- Health insurance
- Compliance warnings

**Stage 8: Support** (~140 lines)
- Test prep needs (IELTS, GRE, GMAT)
- Counseling interest
- Application assistance
- Visa guidance

**Stage 9: Parent View** (~150 lines - conditional)
- Parent financial commitment
- Support level
- Communication preferences

**Stage 10: Commit** (~250 lines)
- Complete profile summary
- Score display (Exposure/Readiness/Affordability)
- Generated task list preview
- Confirmation and submission

**Deliverables**:
- ✅ 5 additional stage components
- ✅ Country gate modal component
- ✅ Task list preview component
- ✅ Final submission flow

**Files Created**:
- `/frontend/src/features/intake/components/stages/Stage6Documents.tsx`
- `/frontend/src/features/intake/components/stages/Stage7Visa.tsx`
- `/frontend/src/features/intake/components/stages/Stage8Support.tsx`
- `/frontend/src/features/intake/components/stages/Stage9ParentView.tsx`
- `/frontend/src/features/intake/components/stages/Stage10Commit.tsx`
- `/frontend/src/features/intake/components/CountryGateModal.tsx`

---

### **Phase 7: State Management & Auto-Save (Days 21-23)**
**Objective**: Zustand store with persistence and auto-save

**Tasks**:
- Zustand store with `persist` middleware
- LocalStorage with 24-hour expiry
- Auto-save hook with 2-second debounce
- Optimistic UI updates
- Error handling and retry logic

**Deliverables**:
- ✅ `intakeStore.ts` with all actions
- ✅ `useAutoSave` hook
- ✅ Persistence across page refreshes
- ✅ Error boundaries

**Files Created**:
- `/frontend/src/features/intake/store/intakeStore.ts` (~230 lines)
- `/frontend/src/features/intake/hooks/useIntakeSession.ts` (~120 lines)
- `/frontend/src/features/intake/hooks/useAutoSave.ts` (~60 lines)
- `/frontend/src/services/intakeApi.ts` (~100 lines)

**Store Structure**:
```typescript
interface IntakeStore {
  session: IntakeSession | null
  currentStage: number
  isLoading: boolean
  isSaving: boolean

  // Actions
  initSession: (actor: Actor, intent: Intent) => Promise<void>
  updatePayload: (updates: Partial<Payload>) => void
  nextStage: () => void
  previousStage: () => void
  saveSession: () => Promise<void>
  calculateScores: () => void
  generateTasks: () => void
  submitSession: () => Promise<void>

  // Branching logic
  shouldShowStage: (stageNumber: number) => boolean
  getNextStage: () => number
}
```

---

### **Phase 8: UI/UX Polish (Days 24-26)**
**Objective**: Professional UI with animations and responsiveness

**Tasks**:
- Progress bar with percentage
- Stage transition animations
- Loading states
- Score cards with color coding (red/yellow/green)
- Task list with checkboxes
- Mobile responsive design (360px+)
- Keyboard navigation (Arrow keys)
- Focus management
- Screen reader announcements

**Deliverables**:
- ✅ WizardShell component with progress bar
- ✅ ScoreCard component
- ✅ TaskList component
- ✅ Mobile-responsive all stages
- ✅ Smooth transitions

**Files Created**:
- `/frontend/src/features/intake/components/WizardShell.tsx` (~160 lines)
- `/frontend/src/features/intake/components/StageRouter.tsx` (~140 lines)
- `/frontend/src/features/intake/components/ScoreCard.tsx` (~100 lines)
- `/frontend/src/features/intake/components/TaskList.tsx` (~130 lines)
- `/frontend/src/features/intake/pages/IntakeWizardPage.tsx` (~180 lines)

**UI Components**:

**Progress Bar**:
```tsx
<div className="flex justify-between mb-2">
  <span className="text-sm font-medium">Step {currentStage} of {totalStages}</span>
  <span className="text-sm text-gray-600">{Math.round(progress)}% Complete</span>
</div>
<div className="h-2 bg-gray-200 rounded-full overflow-hidden">
  <div
    className="h-full bg-gradient-to-r from-[#FF8C42] to-[#FF7B2E] transition-all duration-500"
    style={{ width: `${progress}%` }}
  />
</div>
```

**Score Card**:
```tsx
<div className="grid grid-cols-3 gap-4">
  <ScoreItem label="Exposure" value={scores.exposure} max={10} color="blue" />
  <ScoreItem label="Readiness" value={scores.readiness} max={100} color="green" />
  <ScoreItem label="Affordability" value={scores.affordability} max={100} color="orange" />
</div>
```

---

### **Phase 9: Accessibility & Testing (Days 27-30)**
**Objective**: WCAG 2.1 AA compliance and comprehensive testing

**Tasks**:
- WCAG 2.1 AA compliance audit
- Keyboard navigation testing
- Screen reader testing (NVDA/JAWS)
- Color contrast verification
- E2E tests with Playwright:
  - Happy path (all 10 stages)
  - Branching scenarios (parent track, explore vs. apply)
  - Country gates (blocking modals)
  - Auto-save and resume
  - Mobile viewport tests

**Deliverables**:
- ✅ E2E test suite (8+ scenarios)
- ✅ Accessibility report
- ✅ Cross-browser testing (Chrome, Firefox, Safari)

**Files Created**:
- `/frontend/tests/intake-wizard.spec.ts` (~450 lines)
- `/frontend/src/features/intake/schemas/validationSchemas.ts` (~350 lines)
- `/frontend/src/features/intake/types/intake.ts` (~200 lines)

**E2E Test Scenarios**:
1. **Happy Path**: Complete all 10 stages as MS applicant
2. **Parent Track**: Test actor='parent' shows Stage 9
3. **Explorer Path**: Test intent='explore' skips Stages 6-7
4. **Country Gates**: Test USA without passport blocks visa stage
5. **Auto-Save**: Refresh mid-wizard, verify state restored
6. **Mobile**: Complete wizard on 360px viewport
7. **Accessibility**: Keyboard navigation through all stages
8. **Branching**: PhD applicant sees PG form, not 12th grade

**Accessibility Features**:
```typescript
// Keyboard navigation
useEffect(() => {
  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight' && !isLastStage) nextStage()
    if (e.key === 'ArrowLeft' && currentStage > 1) previousStage()
  }
  window.addEventListener('keydown', handleKeyDown)
  return () => window.removeEventListener('keydown', handleKeyDown)
}, [currentStage])

// Screen reader announcements
<div role="status" aria-live="polite" className="sr-only">
  {`Step ${currentStage} of ${totalStages}: ${stageTitles[currentStage - 1]}`}
</div>
```

---

### **Phase 10: Integration & Deployment (Days 31-34)**
**Objective**: Production deployment with parallel system

**Tasks**:
- Add intake service routes to main FastAPI app
- Update frontend routing with parallel choice in dashboard
- Data converter: `IntakeSession → UserProfile` on submission
- Deploy to staging
- QA testing
- Production deployment with feature flag

**Deliverables**:
- ✅ Parallel routing in dashboard
- ✅ Data conversion on submit
- ✅ Feature flag: `ENABLE_INTAKE_WIZARD=true`
- ✅ Production deployment

**Integration Code**:

**Backend - Main App Registration**:
```python
# /backend/app/main.py
from intake_service.api import router as intake_router

app.include_router(
    intake_router,
    prefix=f"{settings.API_V1_STR}/intake",
    tags=["intake"]
)
```

**Frontend - Dashboard Dual Choice**:
```tsx
// /frontend/src/pages/DashboardPage.tsx
<div className="grid grid-cols-2 gap-4">
  <button onClick={() => navigate('/onboarding')} className="...">
    <svg>💬</svg>
    <h3>AI Quick Start</h3>
    <p>Chat with Maya (5-10 mins)</p>
  </button>

  <button onClick={() => navigate('/intake')} className="...">
    <svg>📋</svg>
    <h3>Guided Wizard</h3>
    <p>Step-by-step form (15-20 mins)</p>
  </button>
</div>
```

**Data Conversion**:
```python
def convert_intake_to_profile(session: IntakeSession) -> UserProfile:
    """Convert completed intake session to UserProfile model"""
    payload = session.payload

    return UserProfile(
        user_id=session.user_id,
        # Personal
        date_of_birth=payload.get('date_of_birth'),
        current_city=payload.get('current_city'),

        # Goals
        target_degree_level=payload.get('target_degree_level'),
        target_programs=payload.get('target_programs'),
        target_countries=payload.get('target_countries'),
        preferred_intake=payload.get('preferred_intake'),
        journey_phase=_derive_journey_phase(session.intent, session.scores.readiness),

        # Academics (all fields mapped)
        # ... (30+ field mappings)
    )
```

---

## 🎨 User Journey

### Entry Point (Dashboard)
```
┌─────────────────────────────────────────┐
│        Welcome, [User Name]!            │
│                                         │
│   Complete your profile to get started  │
│                                         │
│  ┌─────────────┐  ┌─────────────┐      │
│  │ 💬 AI Chat  │  │ 📋 Wizard   │      │
│  │             │  │             │      │
│  │ Quick Start │  │ Guided Form │      │
│  │ 5-10 mins   │  │ 15-20 mins  │      │
│  │             │  │             │      │
│  │ [Start] ────┼─→│ [Start] ────┼──┐   │
│  └─────────────┘  └─────────────┘  │   │
└─────────────────────────────────────┼───┘
                                      │
                                      ↓
                        /intake (New Wizard)
```

### Wizard Flow
```
Stage 1: Hello & Goals
  ↓ (auto-save every 2s)
Stage 2: Timeline
  ↓
Stage 3: Budget → Calculate Affordability Score
  ↓
Stage 4: Academics → Calculate Readiness Score
  ↓
Stage 5: Program Fit → Calculate Exposure Score
  ↓
Stage 6: Documents [if intent=prepare|apply]
  ↓
Stage 7: Visa [if intent=apply] → Country Gates Check
  ↓
Stage 8: Support
  ↓
Stage 9: Parent View [if actor=parent|both]
  ↓
Stage 10: Commit
  - Show complete summary
  - Display scores (Exposure/Readiness/Affordability)
  - Preview generated tasks (15+ items)
  - [Submit] → Convert to UserProfile → Redirect to Dashboard
```

---

## 🔄 Data Flow

### Auto-Save Mechanism
```
User types in field
  ↓
useAutoSave hook triggers (2s debounce)
  ↓
PATCH /api/intake/sessions/:id { payload: {...updates} }
  ↓
Backend recalculates scores + regenerates tasks
  ↓
Frontend updates Zustand store + localStorage
  ↓
UI reflects new scores/tasks in real-time
```

### Final Submission
```
User clicks [Submit] in Stage 10
  ↓
POST /api/intake/sessions/:id/submit
  ↓
Backend:
  1. Validate all required fields
  2. Calculate final scores
  3. Generate complete task list
  4. Create/Update UserProfile record
  5. Mark intake_session.completed_at = NOW()
  ↓
Frontend:
  ↓
Redirect to /dashboard with success toast
```

---

## 📋 Example: Task Generation

**User Profile**:
- Target: MS in Computer Science, USA, Fall 2025
- Intent: Prepare
- No passport, no IELTS, no GRE

**Generated Tasks**:
1. ✅ **Apply for Passport** (High) - Due: Dec 2024
2. ✅ **Register for IELTS** (High) - Due: Jan 2025
3. ✅ **Prepare for GRE** (High) - Due: Feb 2025
4. ✅ **Request Transcripts** (Medium) - Due: Mar 2025
5. ✅ **Identify 3 LOR Writers** (Medium) - Due: Apr 2025
6. ✅ **Draft Statement of Purpose** (Medium) - Due: May 2025
7. ✅ **Shortlist 10 Universities** (Low) - Due: Jun 2025
8. ✅ **Prepare Financial Documents** (Low) - Due: Jul 2025

---

## 📁 Complete File List

### Backend Files (16 new files)

```
/backend/intake_service/
├── __init__.py                    # 10 lines
├── models.py                      # 80 lines (SQLAlchemy models)
├── schemas.py                     # 300 lines (Pydantic schemas)
├── api.py                         # 250 lines (FastAPI routes)
├── services/
│   ├── __init__.py               # 5 lines
│   ├── scoring.py                # 180 lines
│   ├── tasks.py                  # 300 lines
│   ├── branching.py              # 120 lines
│   └── country_gates.py          # 150 lines
└── tests/
    ├── __init__.py               # 5 lines
    ├── test_scoring.py           # 120 lines
    ├── test_tasks.py             # 100 lines
    ├── test_branching.py         # 80 lines
    └── test_api.py               # 150 lines

/backend/migrations/versions/
├── xxx_create_intake_sessions.py  # 50 lines
└── xxx_create_intake_tasks.py     # 40 lines
```

**Total Backend**: ~1,940 lines

### Frontend Files (28 new files)

```
/frontend/src/features/intake/
├── pages/
│   └── IntakeWizardPage.tsx       # 180 lines
├── components/
│   ├── WizardShell.tsx            # 160 lines
│   ├── StageRouter.tsx            # 140 lines
│   ├── ScoreCard.tsx              # 100 lines
│   ├── TaskList.tsx               # 130 lines
│   ├── CountryGateModal.tsx       # 80 lines
│   └── stages/
│       ├── Stage1HelloGoals.tsx   # 220 lines
│       ├── Stage2Timeline.tsx     # 150 lines
│       ├── Stage3Budget.tsx       # 180 lines
│       ├── Stage4Academics.tsx    # 300 lines
│       ├── Stage5ProgramFit.tsx   # 170 lines
│       ├── Stage6Documents.tsx    # 160 lines
│       ├── Stage7Visa.tsx         # 190 lines
│       ├── Stage8Support.tsx      # 140 lines
│       ├── Stage9ParentView.tsx   # 150 lines
│       └── Stage10Commit.tsx      # 250 lines
├── hooks/
│   ├── useIntakeSession.ts        # 120 lines
│   ├── useStageValidation.ts      # 90 lines
│   └── useAutoSave.ts             # 60 lines
├── store/
│   └── intakeStore.ts             # 230 lines
├── types/
│   └── intake.ts                  # 200 lines
└── schemas/
    └── validationSchemas.ts       # 350 lines

/frontend/src/services/
└── intakeApi.ts                   # 100 lines

/frontend/tests/
└── intake-wizard.spec.ts          # 450 lines
```

**Total Frontend**: ~3,900 lines

**Grand Total**: ~5,840 lines of new code

---

## 🚀 Timeline

**Total Duration**: 34 days (~7 weeks)

| Week | Phases | Deliverables | Lines of Code |
|------|--------|--------------|---------------|
| 1 | Backend foundation + Scoring | API endpoints, database, scoring system | ~800 |
| 2 | Task generation + Branching | Task engine, adaptive logic | ~750 |
| 3 | Frontend Stages 1-5 | First half of wizard | ~1,200 |
| 4 | Frontend Stages 6-10 | Second half + commit stage | ~1,250 |
| 5 | State management + UI polish | Auto-save, animations, responsive design | ~800 |
| 6 | Accessibility + Testing | WCAG compliance, E2E tests | ~900 |
| 7 | Integration + Deployment | Dashboard integration, staging, production | ~140 |

---

## 🎯 Success Metrics

| Metric | Current (AI Chat) | Target (Wizard) |
|--------|-------------------|-----------------|
| Completion Rate | ~60% | >80% |
| Time to Complete | 8-15 mins | 12-18 mins |
| Data Completeness | ~70% fields | >95% fields |
| User Satisfaction | 3.8/5 | >4.3/5 |
| Drop-off Rate | ~40% | <20% |

---

## 🛡️ No Breaking Changes

### Existing AI Onboarding (Maya Chat) Remains Unchanged

**Untouched Routes**:
- ✅ `/api/onboarding/chat` - Still works
- ✅ `/api/onboarding/save-profile` - Still works
- ✅ `/api/onboarding/status` - Still works
- ✅ `/onboarding` frontend route - Still works

**Untouched Code**:
- ✅ All agent code in `agents/onboarding_agent/` - Completely preserved
- ✅ `prompts.py` with Maya's personality - Unchanged
- ✅ `tools.py` with validation logic - Unchanged
- ✅ Frontend `OnboardingChatPage.tsx` - Unchanged

### New Intake Wizard is Completely Parallel

**New Routes**:
- `/api/intake/sessions` (POST, GET)
- `/api/intake/sessions/:id` (PATCH)
- `/api/intake/sessions/:id/submit` (POST)
- `/api/intake/sessions/:id/scores` (GET)
- `/api/intake/sessions/:id/tasks` (GET)

**New Frontend Route**:
- `/intake` - Wizard page

**Separate Database Tables**:
- `intake_sessions` (new table)
- `intake_tasks` (new table)

**Separate Service Directory**:
- `/backend/intake_service/` (completely new)

**Both Systems Convert to Same Model**:
- Both AI chat and wizard → `UserProfile` model on completion
- Seamless integration with existing dashboard and counselor chat

---

## 📦 Deployment Plan

### Week 7: Staging Deployment

**Day 31-32: Staging Setup**
- Deploy backend to staging server
- Run migrations on staging database
- Deploy frontend to staging environment
- Smoke test all 10 stages

**Day 33: QA Testing**
- Internal team testing
- Test all branching scenarios
- Test mobile responsiveness
- Verify accessibility features

**Day 34: Production Deployment**
- Feature flag: `ENABLE_INTAKE_WIZARD=false` (default)
- Deploy to production
- Enable for 5% of users (A/B test)
- Monitor error rates and completion metrics

### Week 8: Beta Release
- Increase to 25% of new users
- Collect user feedback via in-app survey
- Monitor key metrics:
  - Completion rate
  - Average time to complete
  - Drop-off points
  - User satisfaction

### Week 9: Full Rollout
- Gradual increase to 100%
- Keep AI chat as alternative option
- Dashboard shows both options
- Monitor comparative metrics (AI vs. Wizard)

---

## 📝 API Endpoints Reference

### Intake Session Management

**Create Session**
```http
POST /api/v1/intake/sessions
Authorization: Bearer {token}

Request:
{
  "actor": "student",
  "intent": "prepare"
}

Response:
{
  "id": "uuid",
  "user_id": "uuid",
  "stage_pointer": 1,
  "actor": "student",
  "intent": "prepare",
  "payload": {},
  "scores": {"exposure": 0, "readiness": 0, "affordability": 0},
  "created_at": "2025-01-15T10:00:00Z"
}
```

**Update Session**
```http
PATCH /api/v1/intake/sessions/{id}
Authorization: Bearer {token}

Request:
{
  "payload": {
    "target_degree_level": "Masters",
    "target_programs": ["Computer Science"],
    "target_countries": ["USA", "Canada"]
  },
  "stage_pointer": 2
}

Response:
{
  "id": "uuid",
  "stage_pointer": 2,
  "payload": {...},
  "scores": {"exposure": 2, "readiness": 0, "affordability": 0},
  "updated_at": "2025-01-15T10:05:00Z"
}
```

**Get Session**
```http
GET /api/v1/intake/sessions/{id}
Authorization: Bearer {token}

Response:
{
  "id": "uuid",
  "user_id": "uuid",
  "stage_pointer": 5,
  "actor": "student",
  "intent": "prepare",
  "payload": {...},
  "scores": {...},
  "created_at": "2025-01-15T10:00:00Z",
  "updated_at": "2025-01-15T10:30:00Z"
}
```

**Submit Session**
```http
POST /api/v1/intake/sessions/{id}/submit
Authorization: Bearer {token}

Response:
{
  "message": "Profile saved successfully",
  "profile_id": "uuid",
  "tasks_generated": 12,
  "scores": {
    "exposure": 7,
    "readiness": 65,
    "affordability": 80
  }
}
```

**Get Scores**
```http
GET /api/v1/intake/sessions/{id}/scores
Authorization: Bearer {token}

Response:
{
  "exposure": 7,
  "readiness": 65,
  "affordability": 80,
  "updated_at": "2025-01-15T10:30:00Z"
}
```

**Get Tasks**
```http
GET /api/v1/intake/sessions/{id}/tasks
Authorization: Bearer {token}

Response:
{
  "tasks": [
    {
      "id": "uuid",
      "title": "Apply for Passport",
      "description": "Visit nearest Passport Seva Kendra",
      "category": "document",
      "priority": "high",
      "due_date": "2024-12-15",
      "dependencies": [],
      "completed": false
    },
    // ... more tasks
  ],
  "total_tasks": 12,
  "high_priority": 4,
  "completed": 0
}
```

---

## 🧪 Testing Checklist

### Unit Tests (Backend)
- [ ] `test_scoring.py`: All 3 scoring functions with edge cases
- [ ] `test_tasks.py`: Task generation with 15+ templates
- [ ] `test_branching.py`: Stage visibility for all scenarios
- [ ] `test_api.py`: All CRUD operations with authentication

### Integration Tests (Backend)
- [ ] Session creation and retrieval
- [ ] Auto-save with concurrent requests
- [ ] Score recalculation on payload updates
- [ ] Task dependency resolution
- [ ] Country gate validation

### E2E Tests (Frontend - Playwright)
- [ ] **Happy Path**: Complete all 10 stages as MS applicant
- [ ] **Parent Track**: Verify Stage 9 appears for actor='parent'
- [ ] **Explorer Path**: Verify Stages 6-7 skipped for intent='explore'
- [ ] **Country Gates**: Test USA without passport blocks visa stage
- [ ] **Auto-Save**: Refresh mid-wizard, verify state restored from localStorage
- [ ] **Mobile**: Complete wizard on 360px viewport
- [ ] **Accessibility**: Full keyboard navigation (Tab, Arrow keys, Enter)
- [ ] **Branching**: PhD applicant sees PG form in Stage 4

### Accessibility Checklist
- [ ] Color contrast ratio ≥4.5:1 (WCAG AA)
- [ ] All interactive elements have focus indicators
- [ ] Keyboard navigation works for all stages
- [ ] Screen reader announces current stage
- [ ] Form validation errors are announced
- [ ] Alt text for all images/icons
- [ ] Semantic HTML (proper heading hierarchy)
- [ ] ARIA labels for custom components

---

## 🎉 Expected Outcomes

### After 7 Weeks of Development

**Functional Deliverables**:
- ✅ Fully functional 10-stage intake wizard
- ✅ Real-time scoring system (3 metrics)
- ✅ Automated task generation (15+ templates)
- ✅ Adaptive branching based on user profile
- ✅ Country-specific compliance gates
- ✅ Auto-save with 2-second debounce
- ✅ Mobile-responsive (360px+)
- ✅ WCAG 2.1 AA compliant
- ✅ 8+ E2E test scenarios
- ✅ Production deployment with feature flag

**Metrics Improvements**:
- 📈 Completion Rate: 60% → 80%+ (33% improvement)
- 📈 Data Completeness: 70% → 95%+ (36% improvement)
- 📉 Drop-off Rate: 40% → <20% (50% reduction)
- 📊 User Satisfaction: 3.8/5 → 4.3/5+ (13% improvement)

**Business Impact**:
- 🎯 More complete user profiles for better counselor matching
- 🎯 Automated task lists reduce support tickets
- 🎯 Country compliance warnings prevent application errors
- 🎯 Dual onboarding options cater to different user preferences
- 🎯 Real-time scoring provides transparency to users

---

## 🚧 Future Enhancements (Phase 2)

### Not Included in Initial Implementation

1. **Email Magic Links**
   - Resume via email link
   - WhatsApp resume links
   - Estimated effort: 3 days

2. **AI-Assisted Suggestions**
   - GPT-4 powered university recommendations
   - Auto-fill program descriptions from web search
   - Estimated effort: 5 days

3. **Document Upload**
   - Upload transcripts/certificates during wizard
   - OCR extraction to auto-fill grades
   - Estimated effort: 7 days

4. **Real-Time Collaboration**
   - Parent-student co-editing with WebSocket
   - Live updates across devices
   - Estimated effort: 10 days

5. **Multi-Language Support**
   - i18n for Hindi, Tamil, Telugu, Bengali
   - RTL support for Arabic
   - Estimated effort: 8 days

6. **Voice Input**
   - Speech-to-text for mobile users
   - Accessibility for vision-impaired
   - Estimated effort: 5 days

7. **Gamification**
   - Progress badges
   - Completion leaderboard
   - Estimated effort: 4 days

---

## 📞 Support & Maintenance

### Post-Launch Support

**Week 8-12: Active Monitoring**
- Daily error log reviews
- User feedback analysis
- Performance optimization
- Bug fixes (P0-P2 priority)

**Month 2-3: Iterative Improvements**
- Feature enhancements based on feedback
- UI/UX refinements
- Additional task templates
- New country gates

**Ongoing Maintenance**
- Monthly dependency updates
- Security patches
- Database performance tuning
- A/B test analysis

---

## ✅ Definition of Done

### Phase Completion Criteria

Each phase is complete when:
- ✅ All code is written and committed
- ✅ Unit tests pass with >80% coverage
- ✅ Integration tests pass
- ✅ Code review completed
- ✅ Documentation updated
- ✅ Deployed to staging
- ✅ QA sign-off received

### Project Completion Criteria

Project is complete when:
- ✅ All 10 phases delivered
- ✅ E2E test suite passes
- ✅ Accessibility audit passed
- ✅ Deployed to production
- ✅ Feature flag enabled
- ✅ Metrics tracking active
- ✅ User documentation published
- ✅ Support team trained

---

## 📊 Project Tracking

### GitHub Project Board Structure

**Columns**:
1. **Backlog**: All planned tasks
2. **Ready**: Refined tasks ready to start
3. **In Progress**: Currently being developed
4. **Code Review**: Awaiting review
5. **QA Testing**: In testing phase
6. **Done**: Completed and deployed

**Labels**:
- `phase-1` through `phase-10`
- `backend`, `frontend`, `fullstack`
- `bug`, `enhancement`, `documentation`
- `high-priority`, `medium-priority`, `low-priority`
- `accessibility`, `testing`, `performance`

---

## 🎓 Knowledge Transfer

### Documentation to Create

1. **Developer Guide** (`INTAKE_WIZARD_DEV_GUIDE.md`)
   - Setup instructions
   - Architecture overview
   - Code conventions
   - Testing guidelines

2. **API Reference** (Swagger + README)
   - All endpoints with examples
   - Authentication flow
   - Error codes
   - Rate limiting

3. **User Guide** (Help Center article)
   - How to use the wizard
   - Stage-by-stage walkthrough
   - FAQs
   - Troubleshooting

4. **Admin Guide** (Internal docs)
   - Feature flag management
   - Monitoring dashboards
   - Common issues and fixes
   - Database queries

---

## 📋 Risk Assessment

### Technical Risks

| Risk | Impact | Probability | Mitigation |
|------|--------|-------------|------------|
| Auto-save conflicts | Medium | Low | Implement optimistic locking with version numbers |
| LocalStorage quota exceeded | Low | Medium | Compress payload, implement cleanup strategy |
| Scoring calculation performance | Medium | Low | Cache scores, recalculate only on relevant changes |
| Database migration failure | High | Low | Test migrations on staging, have rollback plan |
| Browser compatibility | Medium | Medium | Polyfills for older browsers, feature detection |

### Business Risks

| Risk | Impact | Probability | Mitigation |
|------|--------|-------------|------------|
| Low user adoption | High | Medium | A/B test, collect feedback, iterate UI |
| High drop-off at Stage 4 | Medium | Medium | Optional fields, save & resume, progress indicators |
| Users prefer AI chat | Medium | Low | Keep both options, track preferences |
| Incomplete profiles | Low | Low | Validation, required fields, blocking stages |

---

## 🎯 Success Criteria Summary

### Must-Have (MVP)
- ✅ All 10 stages functional
- ✅ Scoring system working
- ✅ Task generation active
- ✅ Auto-save implemented
- ✅ Mobile responsive
- ✅ 80%+ completion rate
- ✅ <3 second page load
- ✅ Zero P0/P1 bugs

### Should-Have
- ✅ WCAG 2.1 AA compliant
- ✅ 8+ E2E tests
- ✅ 95%+ data completeness
- ✅ 4.3/5 user satisfaction
- ✅ <20% drop-off rate

### Nice-to-Have (Future)
- 🔮 Email magic links
- 🔮 Voice input
- 🔮 Multi-language support
- 🔮 AI-powered suggestions

---

**Document Version**: 1.0
**Last Updated**: January 2025
**Status**: ✅ Approved - Ready for Implementation
**Next Review**: After Phase 5 completion (Day 16)
