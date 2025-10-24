# StudyAbroad.com - Goal Document & Product Requirements

**Version**: 1.0
**Date**: October 17, 2024
**Project Type**: India-focused Study Abroad Portal (TurboTax-style)
**Target Market**: Indian students pursuing education abroad (primarily USA, Canada, UK, Australia)

---

## Table of Contents
1. [Executive Summary](#executive-summary)
2. [Vision & Mission](#vision--mission)
3. [Target Users & Personas](#target-users--personas)
4. [MVP Objectives & Success Metrics](#mvp-objectives--success-metrics)
5. [Core Features - MVP](#core-features---mvp)
6. [Technical Architecture](#technical-architecture)
7. [User Journeys](#user-journeys)
8. [Database Schema](#database-schema)
9. [API Specification](#api-specification)
10. [Design System](#design-system)
11. [Integration Strategy](#integration-strategy)
12. [Implementation Timeline](#implementation-timeline)
13. [Future Roadmap](#future-roadmap)
14. [Success Criteria](#success-criteria)
15. [Risks & Mitigations](#risks--mitigations)

---

## 1. Executive Summary

**StudyAbroad.com** is an AI-powered, India-focused study abroad platform that aims to revolutionize how Indian students plan, prepare, and apply for international education. Inspired by the guided, step-by-step approach of TurboTax, our platform centralizes student profiles, documents, and provides intelligent AI-driven guidance throughout the entire study abroad journey.

### Key Differentiators:
- **AI-Powered Counselor**: RAG-based chatbot with curated knowledge base for instant, personalized guidance
- **TurboTax-Style Guidance**: Progressive disclosure, smart checklists, deadline tracking
- **Mobile-First**: Optimized for Indian 4G networks, WhatsApp-heavy users
- **Document Intelligence**: OCR, validation, versioning for all student documents
- **End-to-End Platform**: From exploration to post-arrival support

### MVP Scope:
Phase 1 focuses on **Landing Page + Authentication + User Profile + AI Counselor Chat** to validate core value proposition and gather user feedback.

---

## 2. Vision & Mission

### Vision
To become the most trusted, comprehensive, and intelligent platform for Indian students pursuing global education, reducing complexity and increasing success rates through AI-powered guidance and expert human support.

### Mission
Empower every Indian student with the knowledge, tools, and confidence to successfully navigate their study abroad journey by:
- Providing 24/7 AI-powered guidance that answers 80-90% of queries instantly
- Centralizing all documents, deadlines, and tasks in one intelligent platform
- Automating repetitive tasks (form-filling, deadline tracking, document validation)
- Seamlessly escalating to expert human consultants when needed
- Ensuring transparency, accuracy, and compliance at every step

### Success Vision (3 Years)
- **50,000+ students** actively using the platform
- **80% reduction** in missed deadlines and document errors
- **30% faster** application-to-offer timelines
- **70%+ first-contact resolution** via AI chat
- **4.5/5+ CSAT** rating from students and parents

---

## 3. Target Users & Personas

### Primary Persona: Ravi - Indian UG Student (US Masters Aspirant)

**Demographics**:
- Age: 21-24
- Location: Tier 1/2 cities (Bangalore, Hyderabad, Pune, Mumbai, Delhi)
- Education: BE/BTech Computer Science (3rd/4th year or recent graduate)
- GPA: 7.5-9.0 / 10
- English: IELTS 7.0+ / TOEFL 100+
- Tech Savvy: High
- Device: Smartphone-first (Android majority), laptop for serious work

**Goals**:
- Get into top US universities for MS in CS/Data Science/AI
- Secure scholarships or assistantships
- Understand visa process and financial requirements
- Maximize chances with limited budget

**Pain Points**:
- Overwhelmed by information overload (too many blogs, conflicting advice)
- Unclear about which universities to target based on profile
- Confused about GRE/TOEFL score requirements
- Worried about visa rejection
- Struggling with SOP/LOR writing
- Missing deadlines due to poor tracking
- Expensive consultant fees (₹50,000 - ₹2,00,000)

**Needs**:
- Personalized university recommendations
- Clear, step-by-step guidance
- Deadline reminders and task management
- Document templates and examples
- Quick answers to common questions
- Affordable or free guidance

### Secondary Persona: Priya - Parent/Sponsor

**Demographics**:
- Age: 45-55
- Occupation: Business owner, IT professional, government employee
- Tech Literacy: Medium
- Primary Concern: Financial planning and child's safety

**Goals**:
- Understand total cost of studying abroad
- Explore education loan options
- Track child's application progress
- Ensure child is on track with deadlines
- Verify consultant's advice

**Pain Points**:
- Lack of transparency in consultant services
- Unclear about financial requirements (tuition + living costs)
- Worried about visa rejection after spending lakhs
- Can't track child's progress

**Needs**:
- Read-only access to child's profile
- Financial planner with cost breakdown
- Progress tracking dashboard
- Trust and transparency

### Tertiary Persona: Consultant/Counselor (Phase 2)

**Demographics**:
- Age: 28-45
- Experience: 3-10 years in study abroad consulting
- Handles: 50-200 students per year
- Pain Points: Manual document review, repetitive questions, SLA pressure

**Needs**:
- Efficient student triage
- Pre-filled applications
- Document review tools
- Communication tools (WhatsApp, email integration)
- SLA tracking

---

## 4. MVP Objectives & Success Metrics

### Primary Objectives

1. **Validate Product-Market Fit**
   - Demonstrate value of AI counselor to students
   - Prove that students will create detailed profiles
   - Understand most common questions and pain points

2. **Build Core Platform Foundation**
   - Secure authentication and user management
   - Robust profile data model
   - Scalable chat infrastructure
   - Integration with existing RAG agent

3. **Gather User Feedback**
   - Which features are most valuable?
   - What questions does AI answer well vs. poorly?
   - What's missing from MVP?

### Success Metrics (MVP - 3 Months Post-Launch)

| Metric | Target | Measurement |
|--------|--------|-------------|
| **User Registration** | 500+ users | Registration funnel |
| **Profile Completion** | 60%+ complete profiles | Profile completion % |
| **Chat Engagement** | 70%+ users chat within first session | Chat initiation rate |
| **Chat Satisfaction** | 4.0/5+ rating | Post-chat survey |
| **Session Duration** | 10+ minutes average | Analytics |
| **Return Users** | 40%+ return within 7 days | Cohort analysis |
| **Mobile Usage** | 60%+ sessions from mobile | Device analytics |
| **Page Load Time** | < 3s on 4G | Performance monitoring |
| **AI Answer Rate** | 70%+ questions answered by AI without escalation | Chat logs analysis |

### Key Performance Indicators (Long-term)

- **Time to Offer**: Reduce by 30% (from avg 6 months to 4 months)
- **Missed Deadlines**: Reduce by 80%
- **Document Resubmission**: Reduce by 50%
- **Consultant Productivity**: Increase by 2× (cases/day)
- **First Contact Resolution**: 70%+ via AI chat
- **CSAT**: 4.5/5+
- **NPS**: 60+

---

## 5. Core Features - MVP

### 5.1 Landing Page

**Purpose**: Convert visitors to registered users

**Key Sections**:

1. **Hero Section** (Split-screen design as shown in image)
   - **Left Panel** (Dark navy background):
     - Logo: "StudyAbroad.com"
     - Tagline: "Where Dreams Become Reality"
     - Login form:
       - Email address input
       - Password input
       - "Sign In" button (orange)
       - Social login (Google, Microsoft)
       - "Sign up" link

   - **Right Panel** (Cream/beige background):
     - Trust badge: "Trusted by 15,000+ Students"
     - Headline: "Your Journey to Global Excellence"
     - Sub-headline: "Empowering Indian students with AI-driven guidance, expert consultants, and seamless documentation to unlock world-class education in USA, Canada, and beyond."

2. **Features Showcase**
   - **AI Career Guidance** (Target icon)
     - Personalized recommendations
   - **Smart Documentation** (USA flag icon)
     - Automated application process
   - **Global Network** (Globe icon)
     - 200+ partner universities

3. **CTAs**
   - "Begin Your Journey" (orange button)
   - "Explore Programs" (white button)

4. **Social Proof Stats**
   - 15K+ Students Placed
   - 200+ Universities
   - 95% Success Rate

**Conversion Goals**:
- Click "Begin Your Journey" → Registration flow
- Click "Sign In" → Login modal/page
- Social proof → Build trust

---

### 5.2 Authentication System

**Registration Flow**:

1. **Step 1: Basic Information**
   - Email address (validated, unique)
   - Password (min 8 chars, strength indicator)
   - Confirm password
   - Full name
   - Phone number (optional, Indian +91 format)
   - Accept Terms & Privacy Policy (checkbox)
   - "Create Account" button

2. **Step 2: Email Verification** (Phase 2)
   - Send verification email
   - User clicks link to verify
   - Account activated

**Login Flow**:
- Email + Password
- "Remember me" checkbox
- "Forgot password?" link (Phase 2)
- Social login options:
  - Google OAuth
  - Microsoft OAuth

**Security Features**:
- Password hashing: bcrypt (cost factor 12)
- JWT tokens:
  - Access token: 15 minutes expiry
  - Refresh token: 7 days expiry
- HttpOnly cookies for tokens
- CSRF protection
- Rate limiting: 5 login attempts per minute per IP
- Session management (logout, logout all devices)

**User States**:
- Not authenticated (guest)
- Authenticated (logged in)
- Email verified (Phase 2)
- Profile complete (has filled profile)

---

### 5.3 User Profile Management

**Profile Structure**:

#### A. Basic Information
- Full name
- Email (verified)
- Phone number (with country code)
- Date of birth
- Current location (city, state, India)
- Profile photo (optional, Phase 2)

#### B. Educational Background
- **10th Standard**:
  - Board (CBSE/ICSE/State)
  - Year of completion
  - Percentage/CGPA
  - School name

- **12th Standard / Diploma**:
  - Board/University
  - Stream (Science/Commerce/Arts)
  - Year of completion
  - Percentage/CGPA
  - School/College name

- **Undergraduate Degree**:
  - Degree (BE/BTech/BSc/BCom/BA, etc.)
  - Specialization (Computer Science, Mechanical, etc.)
  - University/College name
  - Year of completion (or expected)
  - CGPA/Percentage
  - Backlogs (number of)
  - Gap years (if any, with reason)

- **Postgraduate Degree** (if applicable):
  - Similar structure as UG

#### C. Test Scores
- **English Proficiency**:
  - IELTS: Overall band + individual scores (L/R/W/S)
  - TOEFL iBT: Total + section scores
  - PTE Academic: Overall + section scores
  - Duolingo (if applicable)
  - Test date + validity

- **Standardized Tests**:
  - GRE: Verbal, Quant, AWA scores (for Masters)
  - GMAT: Total + section scores (for MBA)
  - Test date + validity

#### D. Work Experience
- Current employment status (Student/Working/Gap)
- For working professionals:
  - Company name
  - Job title
  - Duration (from - to)
  - Relevant to target program? (Yes/No)
  - Brief description (optional)

#### E. Study Abroad Preferences
- **Target Countries** (multi-select):
  - USA
  - Canada
  - UK
  - Australia
  - Germany
  - Other

- **Target Degree Level**:
  - Undergraduate (Bachelors)
  - Postgraduate (Masters)
  - Doctoral (PhD)

- **Target Programs/Majors** (multi-select):
  - Computer Science
  - Data Science
  - Business Analytics
  - MBA
  - Mechanical Engineering
  - [... extensive list]

- **Preferred Intake**:
  - Fall 2024
  - Spring 2025
  - Fall 2025
  - Not decided yet

- **Budget Range**:
  - < ₹10 lakhs
  - ₹10-20 lakhs
  - ₹20-40 lakhs
  - ₹40-60 lakhs
  - > ₹60 lakhs
  - Not sure

- **Scholarship Interest**: Yes/No
- **Loan Required**: Yes/No

#### F. Journey Phase (Auto-detected + Manual)
- **Exploration**: Just started researching
- **Preparation**: Taking/planning tests (GRE/TOEFL)
- **Shortlisting**: Selecting universities
- **Application**: Applying to universities
- **Offer**: Received offer(s)
- **Visa**: Applying for visa
- **Pre-Departure**: Preparing to travel
- **Post-Arrival**: Already abroad (for continued support)

**Profile Management Features**:
- **Profile Wizard** (for first-time users):
  - Multi-step form (5-6 steps)
  - Progress indicator
  - Skip option for optional fields
  - Auto-save on step completion
  - "I'll complete this later" option

- **Profile Completion Indicator**:
  - Visual progress bar (0-100%)
  - Shows which sections are incomplete
  - Encourages completion with benefits:
    - "Complete profile to get personalized recommendations"
    - "Add test scores to see target universities"

- **Edit Profile**:
  - Click to edit any section
  - Inline editing or modal
  - Validation before save
  - Change tracking (updated_at timestamp)

- **Profile Visibility** (Phase 2):
  - Private (default)
  - Share with consultants
  - Share with parents (read-only link)

**Validation Rules**:
- Email: Valid format, unique
- Phone: Valid Indian format
- CGPA: 0-10 scale
- Percentage: 0-100
- Test scores: Within valid ranges
- Dates: Logical (e.g., completion date not in future for completed degrees)

---

### 5.4 AI Counselor Chat

**Purpose**: Provide instant, personalized guidance 24/7

**Chat Interface Design**:

1. **Layout**:
   - Full-screen chat interface (desktop)
   - Bottom-sheet or full-screen (mobile)
   - Message bubbles (user: right/blue, AI: left/gray)
   - Input box at bottom (sticky)
   - "New Conversation" button
   - Conversation history sidebar (desktop) or drawer (mobile)

2. **Features**:
   - **Real-time Streaming**: Token-by-token response (SSE)
   - **Typing Indicators**: "AI Counselor is typing..."
   - **Timestamps**: Relative time (e.g., "2 min ago")
   - **Message Actions**:
     - Copy message
     - Thumbs up/down (feedback)
     - "Ask Consultant" (escalate to human, Phase 2)
   - **Suggested Questions**: Quick actions for common queries
   - **Rich Formatting**: Markdown support (bold, lists, links)

3. **Suggested Questions** (Context-aware):
   - For new users: "Which countries should I consider?", "What is GRE?", "How much does it cost to study in USA?"
   - For users with profile: "Which universities should I target with GRE 315?", "What is the visa process for USA?", "When should I apply for Fall 2025?"

**AI Agent Integration**:

1. **Context Loading**:
   - Load user profile data
   - Format as context string
   - Select appropriate persona:
     - **international_masters** for Indian students targeting US/Canada/UK Masters
     - **us_undergrad** for US domestic (not primary use case)

2. **Agent Capabilities**:
   - **Knowledge Base Retrieval** (RAG):
     - 10 comprehensive guides (~50,000 words total):
       1. US Masters Admissions Process
       2. F-1 Visa Application Guide
       3. GRE Preparation Strategies
       4. TOEFL/IELTS Preparation
       5. Financial Aid & Assistantships
       6. Scholarships for Indian Students
       7. Indian Education Loans (Banks + NBFCs)
       8. SOP and LOR Writing Guide
       9. Application Timeline (Fall/Spring)
       10. OPT/CPT Work Authorization

   - **Web Search**: Real-time information for:
     - Current deadlines (2025 intake)
     - University rankings
     - Scholarship opportunities
     - Policy changes

3. **Personalization**:
   - Greet by name: "Hi Ravi! How can I help you today?"
   - Reference profile: "Given your GRE score of 315 and TOEFL of 102..."
   - Journey-aware: "Since you're in the preparation phase, I recommend..."
   - Remember conversation context

4. **Response Quality**:
   - Cite sources: "[Source: F-1 Visa Process Guide]"
   - Show confidence: "I'm not certain about this, but..."
   - Offer escalation: "Would you like to talk to a consultant about this?"
   - Structured answers:
     - Use bullet points
     - Step-by-step guides
     - Tables for comparisons

**Conversation Management**:

1. **New Conversation**:
   - Click "New Conversation" button
   - Prompts: "Start fresh or continue previous?"
   - Auto-save current conversation

2. **Conversation History**:
   - List of past conversations
   - Show title (auto-generated from first question)
   - Show timestamp and message count
   - Click to load conversation
   - Delete conversation (soft delete)

3. **Conversation Persistence**:
   - Auto-save after each message
   - Conversations stored in PostgreSQL
   - Linked to user account
   - Accessible across devices

**Technical Implementation**:

```python
# Backend: Chat API endpoint
@router.post("/conversations/{conversation_id}/messages")
async def send_message(
    conversation_id: UUID,
    message: str,
    current_user: User = Depends(get_current_user)
):
    # 1. Load user profile
    profile = await get_user_profile(current_user.id)

    # 2. Load conversation history
    conversation = await get_conversation(conversation_id)

    # 3. Create agent with context
    agent = create_student_counselor_agent(
        user_context=format_user_context(profile),
        user_profile=profile_to_dict(profile)
    )

    # 4. Stream response using SSE
    async def generate():
        async for chunk in stream_agent_response(agent, message, conversation):
            yield f"data: {json.dumps({'content': chunk})}\n\n"

    return StreamingResponse(generate(), media_type="text/event-stream")
```

---

## 6. Technical Architecture

### 6.1 System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         Client Layer                             │
│  ┌────────────────┐         ┌──────────────────┐               │
│  │  Web Browser   │         │  Mobile Browser  │               │
│  │  (React SPA)   │         │  (Responsive)    │               │
│  └────────────────┘         └──────────────────┘               │
└─────────────────────────────────────────────────────────────────┘
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      API Gateway / NGINX                         │
│                   (SSL, Load Balancing, CORS)                    │
└─────────────────────────────────────────────────────────────────┘
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                   Backend Layer (FastAPI)                        │
│  ┌──────────────┐  ┌──────────────┐  ┌─────────────────────┐  │
│  │ Auth Service │  │Profile Service│  │  Chat/Agent Service │  │
│  │  (JWT/OAuth) │  │   (CRUD)      │  │  ──────────────────  │  │
│  └──────────────┘  └──────────────┘  │ Integrated RAG Agent │  │
│                                       │ (backend/agents/     │  │
│                                       │  counselor_agent/)   │  │
│                                       │  ┌────────────────┐  │  │
│                                       │  │ OpenAI GPT-4o  │  │  │
│                                       │  │    -mini       │  │  │
│                                       │  └────────────────┘  │  │
│                                       │  ┌────────────────┐  │  │
│                                       │  │ ChromaDB (RAG) │  │  │
│                                       │  │ 206 chunks     │  │  │
│                                       │  └────────────────┘  │  │
│                                       │  ┌────────────────┐  │  │
│                                       │  │ DuckDuckGo     │  │  │
│                                       │  │ Search         │  │  │
│                                       │  └────────────────┘  │  │
│                                       └─────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
         │                    │
         ▼                    ▼
┌──────────────────┐ ┌──────────────────┐
│   PostgreSQL     │ │   PostgreSQL     │
│   (Users, Auth)  │ │ (Profiles, Chat) │
│                  │ │                  │
└──────────────────┘ └──────────────────┘
```

**Key Architecture Updates** (Oct 21, 2025):
- ✅ **Integrated Agent**: Student Counselor Agent now integrated as part of backend
  in `backend/agents/counselor_agent/` (not external service)
- ✅ **ChromaDB Co-located**: Vector database lives alongside agent with 206 document chunks
- ✅ **Direct Function Calling**: Agent can directly call FastAPI endpoints via tools
- ✅ **Simplified Deployment**: Single backend service includes agent, no separate RAG service needed

### 6.2 Technology Stack

#### Frontend
- **Framework**: React 18.2+ with TypeScript 5+
- **Build Tool**: Vite 5+ (fast dev server, optimized builds)
- **Routing**: React Router v6
- **UI Library**:
  - Tailwind CSS 3+ (utility-first)
  - Shadcn/ui (accessible, customizable components)
  - Headless UI (for complex components)
- **State Management**:
  - React Context API (auth, user)
  - Zustand (lightweight, if needed)
- **Form Handling**:
  - React Hook Form (performance)
  - Zod (schema validation)
- **HTTP Client**: Axios with interceptors
- **Real-time**: EventSource (SSE for chat streaming)
- **Icons**: Lucide React
- **Animations**: Framer Motion (optional)

#### Backend
- **Framework**: FastAPI 0.104+ (Python 3.10+)
- **ORM**: SQLAlchemy 2.0 (async support)
- **Database Driver**: asyncpg (PostgreSQL)
- **Migrations**: Alembic
- **Authentication**:
  - python-jose (JWT)
  - passlib + bcrypt (password hashing)
  - python-multipart (OAuth)
- **Validation**: Pydantic v2
- **API Documentation**: Auto-generated (OpenAPI/Swagger)
- **Environment**: python-dotenv

#### Database
- **Primary DB**: PostgreSQL 15+
  - JSONB support for flexible fields
  - Full-text search capabilities
  - UUID primary keys
- **Vector DB**: ChromaDB (existing, for RAG)
  - OpenAI embeddings (text-embedding-3-small)
  - Existing knowledge base preserved

#### AI/RAG
- **Framework**: LangChain 0.3+
- **LLM**: OpenAI GPT-4o-mini
- **Embeddings**: OpenAI text-embedding-3-small
- **Vector Store**: ChromaDB (persistent)
- **Search**: DuckDuckGo (via ddgs library)
- **Agent**: Existing Student Counselor Agent (imported as module)

#### DevOps
- **Containerization**: Docker + Docker Compose
- **Reverse Proxy**: NGINX (production)
- **Process Manager**: Uvicorn (ASGI server)
- **Environment**: Development, Staging, Production
- **Logging**: Python logging + structured logs
- **Monitoring**: (Phase 2: Prometheus, Grafana)

### 6.3 Project Structure

```
indian_abroad/
│
├── frontend/                          # React frontend
│   ├── public/
│   │   ├── index.html
│   │   └── assets/                    # Static images, fonts
│   │
│   ├── src/
│   │   ├── assets/                    # Icons, images
│   │   │
│   │   ├── components/
│   │   │   ├── landing/
│   │   │   │   ├── Hero.tsx           # Hero section
│   │   │   │   ├── Features.tsx       # Feature showcase
│   │   │   │   ├── Stats.tsx          # Statistics section
│   │   │   │   └── LoginCard.tsx      # Login form card
│   │   │   │
│   │   │   ├── auth/
│   │   │   │   ├── LoginForm.tsx
│   │   │   │   ├── RegisterForm.tsx
│   │   │   │   └── SocialLogin.tsx
│   │   │   │
│   │   │   ├── profile/
│   │   │   │   ├── ProfileWizard.tsx  # Multi-step wizard
│   │   │   │   ├── BasicInfo.tsx
│   │   │   │   ├── Education.tsx
│   │   │   │   ├── TestScores.tsx
│   │   │   │   ├── Preferences.tsx
│   │   │   │   └── ProfileCard.tsx
│   │   │   │
│   │   │   ├── chat/
│   │   │   │   ├── ChatInterface.tsx
│   │   │   │   ├── MessageBubble.tsx
│   │   │   │   ├── MessageInput.tsx
│   │   │   │   ├── ConversationList.tsx
│   │   │   │   └── SuggestedQuestions.tsx
│   │   │   │
│   │   │   ├── common/
│   │   │   │   ├── Header.tsx
│   │   │   │   ├── Footer.tsx
│   │   │   │   ├── Button.tsx
│   │   │   │   ├── Input.tsx
│   │   │   │   ├── Modal.tsx
│   │   │   │   └── ProgressBar.tsx
│   │   │   │
│   │   │   └── layout/
│   │   │       ├── DashboardLayout.tsx
│   │   │       └── AuthLayout.tsx
│   │   │
│   │   ├── pages/
│   │   │   ├── LandingPage.tsx
│   │   │   ├── LoginPage.tsx
│   │   │   ├── RegisterPage.tsx
│   │   │   ├── DashboardPage.tsx
│   │   │   ├── ProfilePage.tsx
│   │   │   ├── ChatPage.tsx
│   │   │   └── NotFoundPage.tsx
│   │   │
│   │   ├── hooks/
│   │   │   ├── useAuth.ts             # Authentication hook
│   │   │   ├── useProfile.ts          # Profile hook
│   │   │   ├── useChat.ts             # Chat hook
│   │   │   └── useLocalStorage.ts
│   │   │
│   │   ├── services/
│   │   │   ├── api.ts                 # Axios instance
│   │   │   ├── authService.ts         # Auth API calls
│   │   │   ├── profileService.ts      # Profile API calls
│   │   │   └── chatService.ts         # Chat API calls
│   │   │
│   │   ├── context/
│   │   │   ├── AuthContext.tsx        # Auth state
│   │   │   └── UserContext.tsx        # User profile state
│   │   │
│   │   ├── utils/
│   │   │   ├── validators.ts          # Validation functions
│   │   │   ├── formatters.ts          # Data formatters
│   │   │   └── constants.ts           # Constants
│   │   │
│   │   ├── types/
│   │   │   ├── user.ts                # User types
│   │   │   ├── profile.ts             # Profile types
│   │   │   └── chat.ts                # Chat types
│   │   │
│   │   ├── styles/
│   │   │   └── globals.css            # Global styles
│   │   │
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── vite-env.d.ts
│   │
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   └── .env.example
│
├── backend/                           # FastAPI backend
│   ├── app/
│   │   ├── api/
│   │   │   ├── __init__.py
│   │   │   ├── deps.py                # Dependencies (get_db, get_current_user)
│   │   │   │
│   │   │   ├── auth.py                # Auth routes
│   │   │   │   # POST /api/auth/register
│   │   │   │   # POST /api/auth/login
│   │   │   │   # POST /api/auth/logout
│   │   │   │   # GET /api/auth/me
│   │   │   │   # POST /api/auth/refresh
│   │   │   │
│   │   │   ├── profile.py             # Profile routes
│   │   │   │   # GET /api/profile
│   │   │   │   # PUT /api/profile
│   │   │   │   # GET /api/profile/completion
│   │   │   │
│   │   │   └── chat.py                # Chat routes
│   │   │       # POST /api/chat/conversations
│   │   │       # GET /api/chat/conversations
│   │   │       # GET /api/chat/conversations/{id}
│   │   │       # POST /api/chat/conversations/{id}/messages
│   │   │       # GET /api/chat/conversations/{id}/messages
│   │   │
│   │   ├── models/                    # SQLAlchemy models
│   │   │   ├── __init__.py
│   │   │   ├── user.py                # User, UserProfile
│   │   │   ├── conversation.py        # Conversation, Message
│   │   │   └── base.py                # Base model with timestamps
│   │   │
│   │   ├── schemas/                   # Pydantic schemas
│   │   │   ├── __init__.py
│   │   │   ├── user.py                # UserCreate, UserResponse, UserLogin
│   │   │   ├── profile.py             # ProfileCreate, ProfileUpdate, ProfileResponse
│   │   │   ├── chat.py                # ConversationCreate, MessageCreate, MessageResponse
│   │   │   └── token.py               # Token, TokenPayload
│   │   │
│   │   ├── services/
│   │   │   ├── __init__.py
│   │   │   ├── auth_service.py        # Auth logic (register, login, verify token)
│   │   │   ├── profile_service.py     # Profile CRUD
│   │   │   ├── chat_service.py        # Chat logic
│   │   │   └── agent_service.py       # RAG agent integration
│   │   │
│   │   ├── core/
│   │   │   ├── __init__.py
│   │   │   ├── config.py              # Settings (Pydantic BaseSettings)
│   │   │   ├── security.py            # JWT, password hashing
│   │   │   └── database.py            # DB session, connection
│   │   │
│   │   ├── utils/
│   │   │   ├── __init__.py
│   │   │   └── validators.py          # Custom validators
│   │   │
│   │   └── main.py                    # FastAPI app initialization
│   │
│   ├── alembic/                       # Database migrations
│   │   ├── versions/
│   │   │   └── 001_initial_schema.py
│   │   ├── env.py
│   │   └── alembic.ini
│   │
│   ├── tests/                         # Unit & integration tests
│   │   ├── test_auth.py
│   │   ├── test_profile.py
│   │   └── test_chat.py
│   │
│   ├── requirements.txt
│   ├── .env.example
│   └── README.md
│
├── docs/
│   ├── GOAL_DOCUMENT.md               # This file
│   ├── API_DOCUMENTATION.md           # API specs
│   ├── DEPLOYMENT_GUIDE.md            # Deployment instructions
│   └── USER_GUIDE.md                  # User manual
│
├── docker-compose.yml                 # Local development
├── .gitignore
└── README.md
```

---

## 7. User Journeys

### Journey 1: New User Registration & Profile Setup

**Goal**: User creates account and completes profile

**Steps**:

1. **Landing Page**
   - User arrives at StudyAbroad.com
   - Sees hero section with value proposition
   - Clicks "Begin Your Journey" CTA

2. **Registration**
   - Registration modal/page opens
   - User fills:
     - Email
     - Password (with strength indicator)
     - Confirm password
     - Full name
     - Phone (optional)
     - Accepts T&C
   - Clicks "Create Account"
   - Backend validates and creates user
   - User automatically logged in (JWT tokens set)

3. **Welcome & Profile Wizard Launch**
   - Welcome message: "Welcome [Name]! Let's set up your profile to get personalized guidance."
   - Profile wizard opens (multi-step)

4. **Profile Wizard - Step 1: Basic Info**
   - Date of birth
   - Current location (city, state)
   - Journey phase (dropdown)
   - "Next" button

5. **Profile Wizard - Step 2: Education**
   - Current degree (if pursuing)
   - Institution name
   - CGPA/Percentage
   - Backlogs (if any)
   - Gap years (if any)
   - "Next" button

6. **Profile Wizard - Step 3: Test Scores** (Optional)
   - IELTS/TOEFL/PTE
   - GRE/GMAT (if applicable)
   - "Skip for now" or "Next"

7. **Profile Wizard - Step 4: Preferences**
   - Target countries (checkboxes)
   - Target programs
   - Preferred intake
   - Budget range
   - Scholarship interest
   - "Complete Profile" button

8. **Profile Completion**
   - Success message
   - Profile completion % shown (e.g., 80%)
   - Redirected to Dashboard

9. **Dashboard (First Visit)**
   - Welcome message with personalized greeting
   - Profile card with completion %
   - "Talk to AI Counselor" CTA
   - Quick action cards:
     - "Find Universities"
     - "Learn about Visa Process"
     - "Check Application Deadlines"

**Success Criteria**:
- User has created account
- User has completed ≥ 50% of profile
- User understands next steps

---

### Journey 2: Returning User - AI Counselor Interaction

**Goal**: User asks AI counselor for guidance and gets personalized answers

**Steps**:

1. **Login**
   - User goes to StudyAbroad.com
   - Clicks "Sign In"
   - Enters email + password
   - Logged in, redirected to Dashboard

2. **Dashboard**
   - User sees:
     - "Welcome back, Ravi!"
     - Profile completion: 85%
     - Recent conversations (if any)
     - Quick actions

3. **Start AI Counselor Chat**
   - User clicks "Ask AI Counselor" or "New Conversation"
   - Chat interface opens
   - AI greets: "Hi Ravi! How can I help you today?"
   - Suggested questions shown:
     - "Which universities should I target?"
     - "What is the visa process for USA?"
     - "When should I take GRE?"

4. **User Asks Question**
   - User types: "Which universities should I target for MS in Computer Science with GRE 315 and TOEFL 102?"
   - Clicks "Send" or presses Enter
   - Message appears in chat (right side, blue bubble)

5. **AI Processing & Response**
   - "AI Counselor is typing..." indicator
   - AI agent:
     - Loads user profile (GRE 315, TOEFL 102, CGPA 8.2, BTech CS)
     - Searches knowledge base for university selection guidance
     - Optionally searches web for 2025 rankings
   - Response streams token-by-token:
     ```
     Based on your profile (GRE: 315, TOEFL: 102, CGPA: 8.2), here are some
     universities you should consider for MS in Computer Science:

     **High Reach Universities** (GRE 320+):
     - Stanford University
     - MIT
     - Carnegie Mellon University

     **Target Universities** (GRE 310-320):
     - University of Southern California
     - New York University
     - University of California, San Diego

     **Safe Universities** (GRE 300-310):
     - Arizona State University
     - University of Texas, Dallas
     - State University of New York, Buffalo

     Would you like me to provide more details about any of these universities?

     [Source: Knowledge Base - US Masters Admissions Guide]
     ```

6. **User Continues Conversation**
   - User: "Tell me more about USC"
   - AI provides detailed info about USC (CS program, fees, location, etc.)
   - Cites sources, includes links if available

7. **User Satisfaction**
   - User finds answer helpful
   - Clicks thumbs up 👍
   - Continues exploring other topics or exits

8. **Conversation Auto-Saved**
   - Conversation saved to database
   - Accessible from "Conversation History"
   - Can resume anytime

**Success Criteria**:
- User gets relevant, personalized answer
- Response is accurate and cites sources
- User satisfied (thumbs up or continues conversation)
- Conversation persisted

---

### Journey 3: User Completes Profile & Gets Deadline Reminders (Phase 2)

(Future feature - deadline tracking and reminders)

---

## 8. Database Schema

### 8.1 Entity Relationship Diagram

```
┌─────────────────┐
│     users       │
├─────────────────┤
│ id (PK)         │──┐
│ email (UNIQUE)  │  │
│ password_hash   │  │
│ name            │  │
│ phone           │  │
│ is_active       │  │
│ is_verified     │  │
│ created_at      │  │
│ updated_at      │  │
└─────────────────┘  │
                     │
                     │ 1:1
                     │
                     ▼
          ┌─────────────────────┐
          │   user_profiles     │
          ├─────────────────────┤
          │ id (PK)             │
          │ user_id (FK)        │──┐
          │ date_of_birth       │  │
          │ current_city        │  │
          │ current_country     │  │
          │ // Education        │  │
          │ highest_qual        │  │
          │ institution         │  │
          │ gpa                 │  │
          │ backlogs            │  │
          │ // Test Scores      │  │
          │ ielts_score         │  │
          │ toefl_score         │  │
          │ gre_score           │  │
          │ // Preferences      │  │
          │ target_countries    │  │
          │ target_programs     │  │
          │ budget_min/max      │  │
          │ journey_phase       │  │
          │ profile_completion  │  │
          │ created_at          │  │
          │ updated_at          │  │
          └─────────────────────┘  │
                                   │ 1:N
                                   │
                                   ▼
                        ┌──────────────────┐
                        │  conversations   │
                        ├──────────────────┤
                        │ id (PK)          │──┐
                        │ user_id (FK)     │  │
                        │ title            │  │
                        │ created_at       │  │
                        │ updated_at       │  │
                        └──────────────────┘  │
                                              │ 1:N
                                              │
                                              ▼
                                   ┌───────────────┐
                                   │   messages    │
                                   ├───────────────┤
                                   │ id (PK)       │
                                   │ conv_id (FK)  │
                                   │ role          │
                                   │ content       │
                                   │ created_at    │
                                   └───────────────┘
```

### 8.2 Detailed Schema (PostgreSQL)

```sql
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================================
-- USERS TABLE
-- ============================================================================
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    is_active BOOLEAN DEFAULT TRUE,
    is_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_active ON users(is_active);

-- ============================================================================
-- USER PROFILES TABLE
-- ============================================================================
CREATE TABLE user_profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,

    -- Basic Info
    date_of_birth DATE,
    current_city VARCHAR(100),
    current_state VARCHAR(100),
    current_country VARCHAR(100) DEFAULT 'India',

    -- Education Background
    -- 10th
    tenth_board VARCHAR(50),  -- CBSE/ICSE/State
    tenth_year INT,
    tenth_percentage DECIMAL(5,2),

    -- 12th
    twelfth_board VARCHAR(50),
    twelfth_stream VARCHAR(50),  -- Science/Commerce/Arts
    twelfth_year INT,
    twelfth_percentage DECIMAL(5,2),

    -- Undergraduate
    ug_degree VARCHAR(100),  -- BE/BTech/BSc/etc.
    ug_specialization VARCHAR(100),  -- Computer Science, etc.
    ug_university VARCHAR(255),
    ug_year_of_completion INT,
    ug_gpa DECIMAL(4,2),
    ug_backlogs INT DEFAULT 0,
    ug_gap_years INT DEFAULT 0,

    -- Postgraduate (if applicable)
    pg_degree VARCHAR(100),
    pg_specialization VARCHAR(100),
    pg_university VARCHAR(255),
    pg_year_of_completion INT,
    pg_gpa DECIMAL(4,2),

    -- Test Scores
    ielts_overall DECIMAL(3,1),
    ielts_listening DECIMAL(3,1),
    ielts_reading DECIMAL(3,1),
    ielts_writing DECIMAL(3,1),
    ielts_speaking DECIMAL(3,1),
    ielts_test_date DATE,

    toefl_total INT,
    toefl_reading INT,
    toefl_listening INT,
    toefl_speaking INT,
    toefl_writing INT,
    toefl_test_date DATE,

    pte_overall INT,
    pte_test_date DATE,

    gre_verbal INT,
    gre_quant INT,
    gre_awa DECIMAL(3,1),
    gre_total INT,
    gre_test_date DATE,

    gmat_total INT,
    gmat_test_date DATE,

    -- Work Experience
    is_working BOOLEAN DEFAULT FALSE,
    company_name VARCHAR(255),
    job_title VARCHAR(255),
    work_start_date DATE,
    work_end_date DATE,
    work_years INT DEFAULT 0,
    work_relevant BOOLEAN DEFAULT FALSE,

    -- Study Abroad Preferences
    target_countries TEXT[],  -- Array: ['USA', 'Canada', 'UK']
    target_degree_level VARCHAR(50),  -- Undergraduate/Masters/PhD
    target_programs TEXT[],  -- ['Computer Science', 'Data Science']
    preferred_intake VARCHAR(50),  -- Fall 2024/Spring 2025/etc.
    budget_min DECIMAL(12,2),
    budget_max DECIMAL(12,2),
    scholarship_interest BOOLEAN DEFAULT FALSE,
    loan_required BOOLEAN DEFAULT FALSE,

    -- Journey Tracking
    journey_phase VARCHAR(50) DEFAULT 'exploration',
    -- exploration | preparation | shortlisting | application | offer | visa | pre_departure | post_arrival

    profile_completion_percentage INT DEFAULT 0,

    -- Metadata
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

    CONSTRAINT unique_user_profile UNIQUE(user_id)
);

CREATE INDEX idx_profiles_user_id ON user_profiles(user_id);
CREATE INDEX idx_profiles_journey_phase ON user_profiles(journey_phase);
CREATE INDEX idx_profiles_target_countries ON user_profiles USING GIN(target_countries);

-- ============================================================================
-- CONVERSATIONS TABLE
-- ============================================================================
CREATE TABLE conversations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255),  -- Auto-generated from first message
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_conversations_user_id ON conversations(user_id);
CREATE INDEX idx_conversations_created_at ON conversations(created_at DESC);

-- ============================================================================
-- MESSAGES TABLE
-- ============================================================================
CREATE TABLE messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    role VARCHAR(20) NOT NULL,  -- 'user' or 'assistant'
    content TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_messages_conversation_id ON messages(conversation_id);
CREATE INDEX idx_messages_created_at ON messages(created_at);

-- ============================================================================
-- TRIGGERS FOR updated_at
-- ============================================================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_profiles_updated_at
    BEFORE UPDATE ON user_profiles
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_conversations_updated_at
    BEFORE UPDATE ON conversations
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
```

---

## 9. API Specification

### 9.1 Base URL
- **Development**: `http://localhost:8000`
- **Production**: `https://api.studyabroad.com`

### 9.2 Authentication
All authenticated endpoints require JWT token in header:
```
Authorization: Bearer <access_token>
```

### 9.3 Endpoints

#### Authentication Endpoints

**POST /api/auth/register**
Register a new user.

Request:
```json
{
  "email": "ravi@example.com",
  "password": "SecurePassword123!",
  "name": "Ravi Kumar",
  "phone": "+919876543210"
}
```

Response (201 Created):
```json
{
  "id": "uuid",
  "email": "ravi@example.com",
  "name": "Ravi Kumar",
  "is_verified": false,
  "created_at": "2024-10-17T10:30:00Z"
}
```

---

**POST /api/auth/login**
Login with email and password.

Request:
```json
{
  "email": "ravi@example.com",
  "password": "SecurePassword123!"
}
```

Response (200 OK):
```json
{
  "access_token": "eyJ0eXAiOiJKV1QiLCJhbGc...",
  "refresh_token": "eyJ0eXAiOiJKV1QiLCJhbGc...",
  "token_type": "bearer",
  "user": {
    "id": "uuid",
    "email": "ravi@example.com",
    "name": "Ravi Kumar"
  }
}
```

---

**GET /api/auth/me**
Get current authenticated user.

Response (200 OK):
```json
{
  "id": "uuid",
  "email": "ravi@example.com",
  "name": "Ravi Kumar",
  "phone": "+919876543210",
  "is_verified": false,
  "created_at": "2024-10-17T10:30:00Z"
}
```

---

**POST /api/auth/logout**
Logout current user (invalidate token).

Response (200 OK):
```json
{
  "message": "Successfully logged out"
}
```

---

#### Profile Endpoints

**GET /api/profile**
Get user's profile.

Response (200 OK):
```json
{
  "id": "uuid",
  "user_id": "uuid",
  "date_of_birth": "2000-05-15",
  "current_city": "Bangalore",
  "current_country": "India",
  "ug_degree": "BTech",
  "ug_specialization": "Computer Science",
  "ug_gpa": 8.5,
  "gre_total": 315,
  "toefl_total": 102,
  "target_countries": ["USA", "Canada"],
  "target_programs": ["Computer Science", "Data Science"],
  "journey_phase": "preparation",
  "profile_completion_percentage": 85,
  "created_at": "2024-10-17T10:35:00Z",
  "updated_at": "2024-10-17T12:00:00Z"
}
```

---

**PUT /api/profile**
Update user's profile.

Request:
```json
{
  "ug_gpa": 8.7,
  "gre_total": 320,
  "target_countries": ["USA", "Canada", "UK"]
}
```

Response (200 OK):
```json
{
  "id": "uuid",
  "profile_completion_percentage": 90,
  "updated_at": "2024-10-17T13:00:00Z",
  ...
}
```

---

**GET /api/profile/completion**
Get profile completion percentage.

Response (200 OK):
```json
{
  "completion_percentage": 85,
  "missing_fields": [
    "toefl_total",
    "budget_min",
    "budget_max"
  ]
}
```

---

#### Chat Endpoints

**POST /api/chat/conversations**
Create a new conversation.

Request:
```json
{
  "title": "University Selection"
}
```

Response (201 Created):
```json
{
  "id": "uuid",
  "user_id": "uuid",
  "title": "University Selection",
  "created_at": "2024-10-17T14:00:00Z"
}
```

---

**GET /api/chat/conversations**
List all user's conversations.

Response (200 OK):
```json
{
  "conversations": [
    {
      "id": "uuid",
      "title": "University Selection",
      "message_count": 12,
      "last_message_at": "2024-10-17T15:30:00Z",
      "created_at": "2024-10-17T14:00:00Z"
    },
    ...
  ]
}
```

---

**GET /api/chat/conversations/{conversation_id}**
Get a specific conversation.

Response (200 OK):
```json
{
  "id": "uuid",
  "title": "University Selection",
  "messages": [
    {
      "id": "uuid",
      "role": "user",
      "content": "Which universities should I target?",
      "created_at": "2024-10-17T14:01:00Z"
    },
    {
      "id": "uuid",
      "role": "assistant",
      "content": "Based on your GRE score of 315...",
      "created_at": "2024-10-17T14:01:05Z"
    }
  ],
  "created_at": "2024-10-17T14:00:00Z"
}
```

---

**POST /api/chat/conversations/{conversation_id}/messages**
Send a message (with SSE streaming).

Request:
```json
{
  "content": "Tell me about USC's CS program"
}
```

Response (200 OK, Server-Sent Events):
```
data: {"content": "The "}
data: {"content": "University "}
data: {"content": "of "}
data: {"content": "Southern "}
data: {"content": "California "}
...
data: {"done": true}
```

---

## 10. Design System

### 10.1 Color Palette

**Primary Colors**:
- **Navy Blue**: `#2C3E50` (Dark backgrounds, headers)
- **Orange**: `#FF8C42` (CTAs, links, accents)
- **Cream/Beige**: `#F5F2ED` (Light backgrounds)
- **White**: `#FFFFFF`

**Semantic Colors**:
- **Success Green**: `#10B981`
- **Error Red**: `#EF4444`
- **Warning Yellow**: `#F59E0B`
- **Info Blue**: `#3B82F6`

**Text Colors**:
- **Primary**: `#1F2937` (Headings)
- **Secondary**: `#6B7280` (Body text)
- **Muted**: `#9CA3AF` (Captions, placeholders)

**Backgrounds**:
- **Dark**: `#2C3E50`
- **Light**: `#F5F2ED`
- **Card**: `#FFFFFF` with shadow

### 10.2 Typography

**Font Family**:
- **Primary**: Inter, system-ui, sans-serif
- **Headings**: Poppins, Inter, sans-serif (optional)
- **Code**: 'Fira Code', monospace

**Font Sizes** (Tailwind CSS):
- `text-xs`: 0.75rem (12px)
- `text-sm`: 0.875rem (14px)
- `text-base`: 1rem (16px)
- `text-lg`: 1.125rem (18px)
- `text-xl`: 1.25rem (20px)
- `text-2xl`: 1.5rem (24px)
- `text-3xl`: 1.875rem (30px)
- `text-4xl`: 2.25rem (36px)
- `text-5xl`: 3rem (48px)

**Font Weights**:
- Regular: 400
- Medium: 500
- Semibold: 600
- Bold: 700

### 10.3 Spacing

**Scale** (Tailwind):
- `0.5`: 0.125rem (2px)
- `1`: 0.25rem (4px)
- `2`: 0.5rem (8px)
- `3`: 0.75rem (12px)
- `4`: 1rem (16px)
- `6`: 1.5rem (24px)
- `8`: 2rem (32px)
- `12`: 3rem (48px)
- `16`: 4rem (64px)

### 10.4 Components

**Buttons**:
- **Primary** (Orange):
  - Background: `#FF8C42`
  - Text: `#FFFFFF`
  - Hover: Darken 10%
  - Padding: `px-6 py-3`
  - Border radius: `rounded-lg` (8px)

- **Secondary** (White):
  - Background: `#FFFFFF`
  - Text: `#2C3E50`
  - Border: `1px solid #E5E7EB`
  - Hover: Background `#F9FAFB`

**Input Fields**:
- Border: `1px solid #D1D5DB`
- Background: `#FFFFFF` or `rgba(255,255,255,0.1)` (on dark)
- Padding: `px-4 py-3`
- Border radius: `rounded-md` (6px)
- Focus: Border color `#FF8C42`, ring 2px

**Cards**:
- Background: `#FFFFFF`
- Shadow: `shadow-md`
- Border radius: `rounded-xl` (12px)
- Padding: `p-6`

---

## 11. Integration Strategy with Existing RAG Agent

### 11.1 Current State
The existing agent (`simple_weather_agent/`) has:
- LangChain-based RAG agent
- ChromaDB vector store with embedded knowledge base
- JSON-based memory system (user profiles)
- Streamlit UI

### 11.2 Integration Approach

**Goal**: Preserve agent functionality while integrating with new backend and database.

**Strategy**:

1. **Keep Existing Agent Code**
   - Do NOT modify `simple_weather_agent/` directory
   - Import as Python module in FastAPI backend

2. **Database Migration**
   - Migrate JSON user profiles to PostgreSQL
   - Create adapter layer to convert between:
     - SQLAlchemy models ↔ Agent's expected format
   - Keep ChromaDB as-is for RAG (no changes)

3. **Backend Service Layer**
   - Create `agent_service.py` in FastAPI backend
   - Responsibilities:
     - Load user profile from PostgreSQL
     - Convert to agent-compatible format
     - Initialize agent with user context
     - Handle streaming responses
     - Save conversation to PostgreSQL

4. **Conversation Persistence**
   - Old: JSON files in `user_profiles/`
   - New: PostgreSQL `conversations` + `messages` tables
   - Migration: One-time script to import old conversations (optional)

### 11.3 Implementation Details

**File: backend/app/services/agent_service.py**

```python
import sys
import os

# Add simple_weather_agent to Python path
sys.path.insert(0, '/Users/mohanakarthikeyan/Documents/Mohan/Projects/AI_LLM/simple_weather_agent')

from agent import create_student_counselor_agent
from sqlalchemy.orm import Session
from app.models.user import UserProfile
from app.models.conversation import Conversation, Message
from typing import AsyncGenerator
import json

class AgentService:
    """Service to integrate RAG agent with FastAPI backend."""

    @staticmethod
    def format_user_context(profile: UserProfile) -> str:
        """Convert SQLAlchemy profile model to agent context string."""
        context_parts = []

        context_parts.append(f"Student: {profile.user.name}")
        context_parts.append(f"Student Type: international_masters")

        if profile.current_city:
            context_parts.append(f"Location: {profile.current_city}, India")

        if profile.ug_degree:
            context_parts.append(f"Current Degree: {profile.ug_degree} {profile.ug_specialization}")

        if profile.ug_gpa:
            context_parts.append(f"GPA: {profile.ug_gpa}")

        if profile.gre_total:
            context_parts.append(f"GRE Score: {profile.gre_total}")

        if profile.toefl_total:
            context_parts.append(f"TOEFL Score: {profile.toefl_total}")
        elif profile.ielts_overall:
            context_parts.append(f"IELTS Score: {profile.ielts_overall}")

        if profile.journey_phase:
            context_parts.append(f"Journey Phase: {profile.journey_phase}")

        if profile.target_countries:
            context_parts.append(f"Target Countries: {', '.join(profile.target_countries)}")

        return "\n".join(context_parts)

    @staticmethod
    def profile_to_dict(profile: UserProfile) -> dict:
        """Convert SQLAlchemy profile to dict for agent."""
        return {
            "name": profile.user.name,
            "student_type": "international_masters",
            "gre_score": profile.gre_total,
            "toefl_score": profile.toefl_total,
            "ielts_score": profile.ielts_overall,
            "gpa": profile.ug_gpa,
            "current_degree": f"{profile.ug_degree} {profile.ug_specialization}",
            "journey_phase": profile.journey_phase,
            "target_countries": profile.target_countries,
            "target_degree": profile.target_degree_level,
        }

    @staticmethod
    async def stream_response(
        user_message: str,
        profile: UserProfile,
        conversation_id: str,
        db: Session
    ) -> AsyncGenerator[str, None]:
        """
        Stream agent response token-by-token.

        Args:
            user_message: User's question
            profile: User profile model
            conversation_id: Conversation UUID
            db: Database session

        Yields:
            String chunks of AI response
        """
        # 1. Format user context
        user_context = AgentService.format_user_context(profile)
        profile_dict = AgentService.profile_to_dict(profile)

        # 2. Create agent with context
        agent = create_student_counselor_agent(
            user_context=user_context,
            user_profile=profile_dict
        )

        # 3. Load conversation history (last 10 messages)
        conversation = db.query(Conversation).filter(
            Conversation.id == conversation_id
        ).first()

        messages = db.query(Message).filter(
            Message.conversation_id == conversation_id
        ).order_by(Message.created_at.desc()).limit(10).all()

        # Convert to LangChain format
        from langchain_core.messages import HumanMessage, AIMessage
        chat_history = []
        for msg in reversed(messages):
            if msg.role == "user":
                chat_history.append(HumanMessage(content=msg.content))
            else:
                chat_history.append(AIMessage(content=msg.content))

        # 4. Save user message
        user_msg = Message(
            conversation_id=conversation_id,
            role="user",
            content=user_message
        )
        db.add(user_msg)
        db.commit()

        # 5. Stream agent response
        full_response = ""

        try:
            for chunk in agent.stream({
                "input": user_message,
                "chat_history": chat_history
            }):
                # Extract text from chunk
                if "output" in chunk:
                    text = chunk["output"]
                    full_response += text
                    yield text

        except Exception as e:
            error_msg = f"Sorry, I encountered an error: {str(e)}"
            yield error_msg
            full_response = error_msg

        # 6. Save AI message
        ai_msg = Message(
            conversation_id=conversation_id,
            role="assistant",
            content=full_response
        )
        db.add(ai_msg)

        # Update conversation updated_at
        conversation.updated_at = db.func.now()
        db.commit()
```

**File: backend/app/api/chat.py**

```python
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from uuid import UUID
import json

from app.api.deps import get_db, get_current_user
from app.models.user import User
from app.services.agent_service import AgentService
from app.services.profile_service import ProfileService

router = APIRouter()

@router.post("/conversations/{conversation_id}/messages")
async def send_message(
    conversation_id: UUID,
    message: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Send a message and get streaming response from AI agent."""

    # 1. Verify conversation belongs to user
    conversation = db.query(Conversation).filter(
        Conversation.id == conversation_id,
        Conversation.user_id == current_user.id
    ).first()

    if not conversation:
        raise HTTPException(status_code=404, detail="Conversation not found")

    # 2. Load user profile
    profile = ProfileService.get_profile(db, current_user.id)

    if not profile:
        raise HTTPException(
            status_code=400,
            detail="Please complete your profile first"
        )

    # 3. Stream response
    async def event_generator():
        async for chunk in AgentService.stream_response(
            user_message=message,
            profile=profile,
            conversation_id=conversation_id,
            db=db
        ):
            yield f"data: {json.dumps({'content': chunk})}\n\n"

        # Send done signal
        yield f"data: {json.dumps({'done': True})}\n\n"

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream"
    )
```

### 11.4 Migration Steps

1. **Week 4 - Integration**
   - Add `simple_weather_agent` to Python path in backend
   - Create `agent_service.py` with adapter functions
   - Test agent initialization with PostgreSQL profiles
   - Implement streaming endpoint
   - Test end-to-end chat flow

2. **Testing**
   - Unit tests for adapter functions
   - Integration tests for chat API
   - Load testing for concurrent users
   - Verify ChromaDB still works (no changes)

3. **Data Migration** (Optional)
   - Script to import old JSON profiles to PostgreSQL
   - Script to import old conversations
   - Validation and testing

---

## 12. Implementation Timeline

**Updated**: October 21, 2025
**Approach**: Component-by-component with testing before moving forward
**Duration**: 21 days (3 weeks) across 7 phases
**Testing Strategy**: Build → Test → Verify → Document → Next Component

---

### ✅ COMPLETED: Foundation & Authentication (Oct 17-21)

**Backend**:
- ✅ Setup FastAPI project structure
- ✅ Configure PostgreSQL with Docker Compose (port 5434)
- ✅ Create database schema (Alembic migrations)
- ✅ Setup environment variables (.env)
- ✅ Basic FastAPI app with CORS
- ✅ User model + CRUD operations
- ✅ Password hashing (bcrypt)
- ✅ JWT token generation and validation
- ✅ Auth endpoints (register, login, me, logout)

**Frontend**:
- ✅ Setup React + TypeScript + Vite project
- ✅ Configure Tailwind CSS v4
- ✅ Setup React Router
- ✅ Landing page (split-screen design)
- ✅ Login/Signup forms with validation
- ✅ Auth service with token management
- ✅ Welcome screen after login

**Deliverable**: ✅ Users can register, login, and access authenticated routes

---

### ✅ PHASE 1: Agent Integration (Oct 21) - COMPLETE

**Status**: ✅ ALL TESTS PASSED (9/9)
**Objective**: Copy and verify counselor agent functionality

**Component 1.1: Agent Setup & Testing**
- ✅ Copy agent from simple_weather_agent to backend/agents/counselor_agent/
- ✅ Update requirements.txt with langgraph, langchain-community
- ✅ Configure OpenAI API key in .env
- ✅ Create Python package structure (__init__.py files)
- ✅ Test 1: Agent Initialization (3/3 passed)
- ✅ Test 2: Agent Response (2/2 passed)
- ✅ Test 3: ChromaDB Access (4/4 passed)
- ✅ Document results in TESTING_LOG.md

**Component 1.2: Documentation Updates**
- ✅ Update GOAL_DOCUMENT.md with integrated agent approach
- ✅ Add architecture diagram showing agent in backend/agents/
- ⏳ Update this timeline section (in progress)

**Deliverable**: ✅ Agent integrated, tested, and documented (206 ChromaDB chunks verified)

---

### PHASE 2: Profile Management APIs (Days 4-6)

**Objective**: Backend APIs for profile CRUD + completion tracking

**Backend Tasks**:
- [ ] UserProfile model with all fields:
  - Personal: name, email, phone, date_of_birth, gender, location
  - Education: degree, major, university, GPA, graduation_year
  - Test Scores: GRE (verbal, quant, analytical), TOEFL/IELTS
  - Preferences: target_countries, study_level, target_intake, budget
- [ ] Profile CRUD endpoints:
  - GET /api/profile (get current user's profile)
  - PUT /api/profile (update profile)
  - GET /api/profile/completion (calculate % complete)
- [ ] Profile completion percentage algorithm
- [ ] Validation rules (Pydantic schemas)
- [ ] Database migration

**Frontend Tasks**:
- [ ] Profile service (API calls)
- [ ] Profile types/interfaces (TypeScript)

**Testing**:
- [ ] Unit tests for profile completion algorithm
- [ ] API tests (create, read, update)
- [ ] Test validation rules (required fields, formats)
- [ ] Document in TESTING_LOG.md

**Deliverable**: Profile APIs with 0-100% completion tracking

---

### PHASE 3: Dashboard & Navigation (Days 7-9)

**Objective**: Protected dashboard with navigation and profile display

**Frontend Tasks**:
- [ ] Dashboard layout component
- [ ] Navigation component (sidebar/header)
- [ ] Profile display card
- [ ] Profile completion indicator (circular progress)
- [ ] Quick actions section
- [ ] Protected route wrapper (AuthContext)
- [ ] Logout functionality
- [ ] Route guards for authenticated pages

**Styling**:
- [ ] Responsive layout (mobile-first)
- [ ] Tailwind CSS components
- [ ] Loading states
- [ ] Empty states

**Testing**:
- [ ] Test protected routes (redirect to login if not authenticated)
- [ ] Test dashboard renders with mock profile
- [ ] Test navigation links
- [ ] Test logout flow
- [ ] Document in TESTING_LOG.md

**Deliverable**: Working dashboard with navigation and profile display

---

### PHASE 4: Onboarding - Form Path (Days 10-12)

**Objective**: Single-page form for profile creation (non-agent path)

**Frontend Tasks**:
- [ ] Onboarding form component (single page, not wizard)
- [ ] Form sections:
  - Personal information
  - Educational background
  - Test scores (GRE, TOEFL, etc.)
  - Study preferences
- [ ] Form validation (React Hook Form + Zod)
- [ ] Auto-save functionality (save on blur or every 30s)
- [ ] "Skip for now" for optional fields
- [ ] Submit and redirect to dashboard
- [ ] Integration with PUT /api/profile

**Design**:
- [ ] Modern, clean UI
- [ ] Clear section headings
- [ ] Helpful tooltips/hints
- [ ] Progress indication
- [ ] Mobile responsive

**Testing**:
- [ ] Test form submission
- [ ] Test validation errors
- [ ] Test auto-save
- [ ] Test "skip" functionality
- [ ] Test profile completion updates
- [ ] Document in TESTING_LOG.md

**Deliverable**: Complete onboarding form path (alternative to chat)

---

### PHASE 5: Onboarding - Agent Path (Days 13-15)

**Objective**: Chat-based onboarding with function calling to update profile

**Agent Integration**:
- [ ] Create function calling tools for agent:
  - update_profile_tool: Updates user profile fields
  - get_profile_tool: Retrieves current profile
  - calculate_completion_tool: Gets completion %
- [ ] Agent service layer (backend/services/agent_service.py)
- [ ] Integrate agent tools with FastAPI endpoints
- [ ] Test agent can call APIs to update profile

**Backend Tasks**:
- [ ] Conversation model (store chat history)
- [ ] Message model (user/assistant messages)
- [ ] Chat endpoints:
  - POST /api/chat/start (create new conversation with agent)
  - POST /api/chat/message (send message, get streaming response)
  - GET /api/chat/history (get conversation history)
- [ ] SSE streaming implementation (Server-Sent Events)
- [ ] Profile-to-context converter (user context for agent)

**Frontend Tasks**:
- [ ] Chat interface component
- [ ] Message bubble component
- [ ] Message input with send button
- [ ] SSE client (EventSource for streaming)
- [ ] Typing indicator while agent responds
- [ ] Display profile updates in real-time
- [ ] "Switch to form" option

**Testing**:
- [ ] Test agent initialization with user profile
- [ ] Test streaming responses
- [ ] Test function calling (agent updates profile via API)
- [ ] Test conversation persistence
- [ ] Test concurrent users
- [ ] Document in TESTING_LOG.md

**Deliverable**: Working chat-based onboarding with profile updates via agent

---

### PHASE 6: AI Counselor Chat (Days 16-18)

**Objective**: General-purpose chat for study abroad guidance

**Backend Tasks**:
- [ ] Extend chat endpoints for general queries (not just onboarding)
- [ ] Add conversation types: onboarding vs counseling
- [ ] Conversation list endpoint (GET /api/chat/conversations)
- [ ] Delete conversation endpoint
- [ ] Add suggested questions feature

**Frontend Tasks**:
- [ ] Chat page (separate from onboarding)
- [ ] Conversation list sidebar
- [ ] New conversation button
- [ ] Suggested questions component
- [ ] Message actions (copy, feedback)
- [ ] Conversation management (delete, rename)
- [ ] Mobile responsive chat UI

**RAG Enhancements**:
- [ ] Verify agent uses profile context in responses
- [ ] Test agent retrieves relevant documents from ChromaDB
- [ ] Test agent uses DuckDuckGo for current information

**Testing**:
- [ ] Test basic queries ("What is GRE?")
- [ ] Test personalized queries ("Which universities should I target?")
- [ ] Test context awareness across messages
- [ ] Test conversation switching
- [ ] Load testing (concurrent users)
- [ ] Document in TESTING_LOG.md

**Deliverable**: Full AI counselor chat for study abroad guidance

---

### PHASE 7: Polish, Security & Final Testing (Days 19-21)

**Polish**:
- [ ] UI/UX refinements across all pages
- [ ] Loading states and spinners
- [ ] Error handling and error messages
- [ ] Empty states (no profile, no conversations)
- [ ] Mobile responsiveness (test on real devices)
- [ ] Performance optimization:
  - Code splitting
  - Lazy loading routes
  - Bundle size reduction

**Security**:
- [ ] Rate limiting on auth endpoints
- [ ] Input sanitization (prevent XSS)
- [ ] SQL injection prevention (verify Pydantic/SQLAlchemy)
- [ ] Secure token storage (httpOnly cookies consideration)
- [ ] CORS configuration review
- [ ] Environment variables security audit

**Testing**:
- [ ] End-to-end testing (user flows)
- [ ] Cross-browser testing
- [ ] Mobile testing (iOS, Android)
- [ ] Security audit:
  - SQL injection (verify ORM usage)
  - XSS (verify React escaping)
  - CSRF (verify protection)
  - JWT validation
- [ ] Performance testing (Lighthouse, Web Vitals)

**Documentation**:
- [ ] API documentation (OpenAPI/Swagger)
- [ ] User guide
- [ ] Deployment guide
- [ ] Developer setup guide
- [ ] Database schema documentation

**Deployment Setup**:
- [ ] Docker Compose for production
- [ ] NGINX configuration
- [ ] SSL certificate setup (Let's Encrypt)
- [ ] Environment variable management
- [ ] Database backup strategy

**Deliverable**: Production-ready MVP

---

## 13. Future Roadmap (Post-MVP)

### Phase 2: Document Vault (Month 2-3)

**Features**:
- Document upload (drag-drop, multiple files)
- Document categories (Passport, Marksheets, Test Scores, etc.)
- File validation (type, size, format)
- OCR and entity extraction:
  - Passport: Name, DOB, Number, Expiry
  - Marksheets: Scores, Institutions
- Document versioning
- Watermarking
- S3 storage integration
- Document expiry tracking

**Database**:
```sql
CREATE TABLE documents (
    id UUID PRIMARY KEY,
    user_id UUID REFERENCES users(id),
    document_type VARCHAR(50),  -- passport, marksheet_10th, etc.
    file_name VARCHAR(255),
    file_path VARCHAR(500),
    file_size BIGINT,
    mime_type VARCHAR(100),
    version INT DEFAULT 1,
    extracted_data JSONB,  -- OCR results
    expiry_date DATE,
    status VARCHAR(50),  -- pending_review, approved, rejected
    created_at TIMESTAMP,
    updated_at TIMESTAMP
);
```

---

### Phase 3: Process Pipelines & Checklists (Month 3-4)

**Features**:
- Country-specific pipelines (US, Canada, UK, Australia)
- Stage-based workflow:
  - Exploration → Preparation → Application → Visa → Departure
- Auto-generated checklists (tasks) based on profile
- Deadline tracking and reminders
- Task dependencies (e.g., "Take TOEFL" before "Apply to Universities")
- Progress tracking (% complete)
- Calendar integration (Google Calendar, Outlook)
- Email/SMS/WhatsApp reminders

**Database**:
```sql
CREATE TABLE pipelines (
    id UUID PRIMARY KEY,
    user_id UUID REFERENCES users(id),
    country VARCHAR(50),
    current_stage VARCHAR(50),
    intake VARCHAR(50),  -- Fall 2025, Spring 2026
    created_at TIMESTAMP
);

CREATE TABLE tasks (
    id UUID PRIMARY KEY,
    pipeline_id UUID REFERENCES pipelines(id),
    title VARCHAR(255),
    description TEXT,
    stage VARCHAR(50),
    due_date DATE,
    status VARCHAR(50),  -- pending, in_progress, completed
    priority VARCHAR(50),  -- low, medium, high
    depends_on UUID REFERENCES tasks(id),  -- Task dependency
    created_at TIMESTAMP
);
```

---

### Phase 4: Consultant Portal (Month 4-5)

**Features**:
- Consultant roles and permissions (RBAC)
- Student assignment (consultant ↔ student)
- Inbox/queue for student queries
- Document review interface:
  - Inline annotations
  - Approve/reject/request changes
- Meeting scheduler (calendar sync)
- SLA tracking (response time, resolution time)
- Communication tools (in-app chat, email)
- Saved replies/macros

**Database**:
```sql
CREATE TABLE consultants (
    id UUID PRIMARY KEY,
    user_id UUID REFERENCES users(id),
    role VARCHAR(50),  -- consultant, team_lead, admin
    specialization TEXT[],  -- ['USA', 'Canada']
    max_capacity INT,  -- Max students per consultant
    created_at TIMESTAMP
);

CREATE TABLE student_consultant_assignments (
    id UUID PRIMARY KEY,
    student_id UUID REFERENCES users(id),
    consultant_id UUID REFERENCES consultants(id),
    assigned_at TIMESTAMP,
    status VARCHAR(50)  -- active, completed
);

CREATE TABLE tickets (
    id UUID PRIMARY KEY,
    student_id UUID REFERENCES users(id),
    consultant_id UUID REFERENCES consultants(id),
    conversation_id UUID REFERENCES conversations(id),
    subject VARCHAR(255),
    status VARCHAR(50),  -- open, in_progress, resolved
    priority VARCHAR(50),
    sla_deadline TIMESTAMP,
    created_at TIMESTAMP
);
```

---

### Phase 5: Advanced Features (Month 6+)

**Features**:
1. **SOP/LOR Builder**:
   - Guided wizard
   - AI-assisted writing (prompts, suggestions)
   - Templates for different programs
   - Plagiarism check
   - Tone/style analysis

2. **Financial Planner**:
   - Cost calculator (tuition + living)
   - Loan eligibility checker
   - Scholarship recommender
   - Proof of funds calculator
   - Bank statement templates

3. **Mock Visa Interview**:
   - Common questions database
   - Video recording (optional)
   - AI feedback on answers
   - Tips and best practices

4. **Scholarship Recommender**:
   - ML model to match profile → scholarships
   - University-specific + external scholarships
   - Application deadline tracking
   - Auto-fill assistance

5. **Payment Gateway**:
   - Plan selection (Free, Basic, Premium)
   - Razorpay/Stripe integration
   - GST invoicing
   - Installment payments

6. **Analytics Dashboard**:
   - For students: Progress tracking, time to offer
   - For consultants: Productivity, SLA compliance
   - For admins: Funnel analysis, retention, revenue

7. **Parent Portal**:
   - Read-only access to student profile
   - Progress tracking
   - Financial overview
   - Communication with consultants

8. **Post-Arrival Support**:
   - Onboarding checklist (SSN, bank account, SIM)
   - Housing finder
   - Job search assistance
   - Community forums

9. **Mobile Apps**:
   - React Native (iOS + Android)
   - Push notifications
   - Offline mode for documents

10. **WhatsApp Integration**:
    - WhatsApp Business API
    - Chatbot for common queries
    - Notifications and reminders
    - Document sharing

---

## 14. Success Criteria

### MVP Launch Criteria (Must Have)

**Functional**:
✅ Landing page matches design mockup
✅ User can register with email+password
✅ User can login and logout
✅ User can complete profile (all sections)
✅ Profile completion % shows correctly
✅ AI counselor chat works with streaming
✅ Conversations are persisted
✅ User profile context is loaded into AI
✅ Responses are accurate and cite sources

**Non-Functional**:
✅ Page load time < 3s on 4G (simulated)
✅ Mobile responsive (tested on iOS + Android)
✅ JWT authentication works securely
✅ Passwords are hashed (bcrypt)
✅ No SQL injection vulnerabilities
✅ CORS configured correctly
✅ HTTPS ready (can deploy with SSL)

**Documentation**:
✅ API documentation (Swagger)
✅ User guide (how to use platform)
✅ Deployment guide (Docker setup)

---

### 3-Month Post-Launch Success Metrics

| Metric | Target | Actual | Status |
|--------|--------|--------|--------|
| Registered Users | 500+ | TBD | - |
| Profile Completion Rate | 60%+ | TBD | - |
| Chat Engagement | 70%+ | TBD | - |
| Chat Satisfaction | 4.0/5+ | TBD | - |
| Return Users (7-day) | 40%+ | TBD | - |
| Mobile Usage | 60%+ | TBD | - |
| Page Load Time (4G) | < 3s | TBD | - |
| AI Answer Rate | 70%+ | TBD | - |

---

## 15. Risks & Mitigations

| Risk | Impact | Probability | Mitigation |
|------|--------|-------------|------------|
| **Landing page design delay** | High | Low | Already provided. No delay expected. |
| **Agent integration complexity** | Medium | Low | Agent is well-structured. Create thin adapter. Test thoroughly. |
| **PostgreSQL performance (chat history)** | Medium | Low | Proper indexing, pagination, archiving old conversations. |
| **Token streaming issues in React** | Medium | Medium | Use EventSource API (proven). Fallback to polling if needed. |
| **Mobile 4G performance** | High | Medium | Bundle size optimization, code splitting, lazy loading, CDN. Test with throttling. |
| **User drop-off during profile setup** | High | Medium | Make profile optional, allow skipping, show clear value proposition. |
| **AI giving incorrect answers** | High | Low | Cite sources, show confidence, allow feedback, escalate to human. |
| **Security vulnerabilities** | Critical | Low | Follow best practices, security audit, penetration testing. |
| **Database migration issues** | Medium | Low | Test migration script, backup data, rollback plan. |
| **Scope creep** | Medium | Medium | Stick to MVP, defer Phase 2 features, prioritize ruthlessly. |

---

## 16. Appendix

### 16.1 Tech Stack Rationale

**Why React?**
- Industry standard, huge ecosystem
- Great developer experience
- Strong TypeScript support
- Easy to find talent

**Why FastAPI?**
- Modern Python framework
- Async support (performance)
- Auto-generated API docs
- Easy integration with existing Python agent

**Why PostgreSQL?**
- Robust, mature, open-source
- JSONB support for flexible fields
- Full-text search
- Great for relational data (users, profiles, conversations)

**Why JWT?**
- Stateless authentication
- Works well with React SPA
- Secure when implemented correctly

**Why ChromaDB (keep existing)?**
- Already embedded, works well
- No need to migrate RAG knowledge base
- Local persistence, no external dependencies

---

### 16.2 Key Decisions

1. **No email verification in MVP**: Defer to Phase 2 to reduce complexity and speed up development.

2. **Profile optional for chat**: Users can start chatting even without completing profile, but personalization will be limited.

3. **Single database (PostgreSQL)**: All data in one DB for simplicity. Can scale out later if needed.

4. **Server-Sent Events for streaming**: SSE is simpler than WebSockets for one-way streaming (AI → user).

5. **Mobile-first design**: India is mobile-heavy. Desktop is secondary.

6. **Docker for development**: Ensures consistency across team, easy setup.

---

### 16.3 Open Questions

1. **Social login priority**: Google only, or also Microsoft/Apple?
   - **Decision**: Google + Microsoft (as shown in design)

2. **Profile wizard: mandatory or optional**?
   - **Decision**: Encourage but allow skip. Show value proposition.

3. **Conversation title: auto-generated or user-entered**?
   - **Decision**: Auto-generate from first user message, allow editing later.

4. **Chat history: load all or paginate**?
   - **Decision**: Load last 20 messages, "Load more" button for older.

5. **Deployment: AWS or DigitalOcean or other**?
   - **Decision**: DigitalOcean for MVP (simpler, cheaper), AWS later if needed.

---

## Conclusion

This goal document defines a comprehensive, AI-powered study abroad platform tailored for Indian students. The MVP focuses on core value: personalized AI counseling powered by RAG, backed by secure authentication and detailed user profiles.

By following the "TurboTax-style" approach with progressive disclosure, smart defaults, and guided workflows, we aim to reduce complexity and increase success rates for students navigating the study abroad journey.

**Next Steps**: Implement Week 1 tasks (project setup + landing page).

---

**Document Version**: 1.0
**Last Updated**: October 17, 2024
**Approved By**: [Stakeholder Name]
