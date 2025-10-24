# StudyAbroad Platform - Debugging & Monitoring Guide

Complete guide for debugging, monitoring, and maintaining the StudyAbroad platform.

---

## Table of Contents

1. [Database Access](#database-access)
2. [Common Debug Queries](#common-debug-queries)
3. [Server Management](#server-management)
4. [Debug Mode & Request Tracing](#debug-mode--request-tracing)
5. [System Restart Procedures](#system-restart-procedures)
6. [Log Monitoring](#log-monitoring)
7. [Troubleshooting](#troubleshooting)

---

## 1. Database Access

### Direct PostgreSQL Access

Access the database directly via Docker:

```bash
# Connect to PostgreSQL shell
docker exec -it studyabroad_db psql -U studyabroad -d studyabroad_db

# Or run a single query
docker exec studyabroad_db psql -U studyabroad -d studyabroad_db -c "YOUR_QUERY_HERE"
```

### Quick Database Info

```bash
# List all tables
docker exec studyabroad_db psql -U studyabroad -d studyabroad_db -c "\dt"

# Describe a specific table
docker exec studyabroad_db psql -U studyabroad -d studyabroad_db -c "\d users"
docker exec studyabroad_db psql -U studyabroad -d studyabroad_db -c "\d intake_sessions"
docker exec studyabroad_db psql -U studyabroad -d studyabroad_db -c "\d conversations"
```

---

## 2. Common Debug Queries

### User & Profile Queries

```sql
-- Find user by email
SELECT id, email, name, is_active, is_verified, created_at
FROM users
WHERE email = 'user@example.com';

-- Check user profile completion
SELECT u.email, u.name,
       p.ug_degree, p.ug_gpa, p.gre_total, p.toefl_total,
       p.target_countries, p.target_programs, p.journey_phase
FROM users u
LEFT JOIN user_profiles p ON u.id = p.user_id
WHERE u.email = 'user@example.com';
```

### Intake Session Queries

```sql
-- Get user's most recent intake session
SELECT id, user_id, stage_pointer, actor, intent,
       payload, scores, completed_at, created_at
FROM intake_sessions
WHERE user_id = 'USER_ID_HERE'
ORDER BY created_at DESC
LIMIT 1;

-- Check intake session payload structure
SELECT email,
       i.stage_pointer,
       i.completed_at,
       jsonb_pretty(i.payload) as payload_data,
       jsonb_pretty(i.scores) as scores_data
FROM users u
JOIN intake_sessions i ON u.id = i.user_id
WHERE u.email = 'user@example.com'
ORDER BY i.created_at DESC
LIMIT 1;

-- List all intake sessions for a user
SELECT id, stage_pointer, actor, intent,
       completed_at, created_at
FROM intake_sessions
WHERE user_id = (SELECT id FROM users WHERE email = 'user@example.com')
ORDER BY created_at DESC;
```

### Conversation & Message Queries

```sql
-- Get user's conversations with message counts
SELECT c.id, c.title, c.created_at, c.updated_at,
       COUNT(m.id) as message_count
FROM conversations c
LEFT JOIN messages m ON c.id = m.conversation_id
WHERE c.user_id = (SELECT id FROM users WHERE email = 'user@example.com')
GROUP BY c.id
ORDER BY c.updated_at DESC;

-- View full conversation with messages
SELECT c.title, m.role, m.content, m.created_at
FROM conversations c
JOIN messages m ON c.id = m.conversation_id
WHERE c.id = 'CONVERSATION_ID_HERE'
ORDER BY m.created_at ASC;

-- Get last 5 messages from a conversation
SELECT role, content, created_at
FROM messages
WHERE conversation_id = 'CONVERSATION_ID_HERE'
ORDER BY created_at DESC
LIMIT 5;
```

### Context Debugging Queries

```sql
-- Complete context view for a user (combines profile + intake)
SELECT
    u.email,
    u.name,
    -- Profile data
    p.ug_degree,
    p.ug_gpa,
    p.gre_total,
    p.toefl_total,
    p.ielts_overall,
    p.work_years,
    p.target_countries as profile_countries,
    p.target_programs as profile_programs,
    -- Intake data
    i.actor,
    i.intent,
    i.stage_pointer,
    i.completed_at,
    jsonb_pretty(i.payload) as intake_payload,
    jsonb_pretty(i.scores) as readiness_scores
FROM users u
LEFT JOIN user_profiles p ON u.id = p.user_id
LEFT JOIN intake_sessions i ON u.id = i.user_id
WHERE u.email = 'user@example.com'
ORDER BY i.created_at DESC
LIMIT 1;
```

### Pre-built Query Script

See `backend/scripts/debug_queries.sql` for more queries you can run directly.

---

## 3. Server Management

### Check Running Services

```bash
# Check if backend is running on port 8000
lsof -i :8000

# Check if frontend is running on port 3001
lsof -i :3001

# Check Docker containers
docker ps
```

### Start Services

#### Backend Server

```bash
# Start backend (from project root)
cd backend
uvicorn app.main:app --reload --port 8000

# Or use the startup script
bash backend/scripts/start_services.sh backend
```

#### Frontend Server

```bash
# Start frontend (from project root)
cd frontend
npm run dev

# Or use the startup script
bash backend/scripts/start_services.sh frontend
```

#### Start All Services

```bash
# Use the automated script
bash backend/scripts/start_services.sh all
```

### Stop Services

```bash
# Stop backend (kill process on port 8000)
lsof -ti :8000 | xargs kill -9

# Stop frontend (kill process on port 3001)
lsof -ti :3001 | xargs kill -9

# Stop Docker containers
docker-compose down
```

### Restart Services

```bash
# Restart backend
lsof -ti :8000 | xargs kill -9
sleep 2
cd backend && uvicorn app.main:app --reload --port 8000

# Restart frontend
lsof -ti :3001 | xargs kill -9
sleep 2
cd frontend && npm run dev
```

---

## 4. Debug Mode & Request Tracing

### Enable Debug Mode

Debug mode provides detailed logging of the entire request flow: User message → Context building → Prompt construction → Agent response.

#### Step 1: Enable in Backend

Edit `backend/.env`:

```bash
DEBUG_AGENT=true
```

#### Step 2: Restart Backend

```bash
lsof -ti :8000 | xargs kill -9
cd backend && uvicorn app.main:app --reload --port 8000
```

### What Debug Mode Shows

When `DEBUG_AGENT=true`, the backend logs will show:

```
[2025-01-17 10:23:45] [REQUEST_ID: abc123]
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📥 USER MESSAGE:
"Which universities should I target for MS in Computer Science?"

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
👤 USER CONTEXT EXTRACTED:

Profile Data Found:
  - Degree: B.Tech in Computer Science
  - GPA: 8.5/10
  - GRE: 320
  - Work Experience: 2 years at TCS

Intake Data Found:
  - Actor: student
  - Intent: apply
  - Target Countries: USA, Canada
  - Target Programs: Computer Science, Data Science
  - Budget: $40,000 - $60,000
  - Readiness Score: 75%

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🤖 SYSTEM PROMPT (first 800 chars):
You are Maya, an experienced study-abroad counselor...

[User Context]
Name: Mohan
Degree: B.Tech in Computer Science
GPA: 8.5
GRE Score: 320
...

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
✅ AGENT RESPONSE (tokens: 342, time: 3.2s):
Hi Mohan! Based on your profile (GRE 320, GPA 8.5), here are my recommendations...
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

### View Debug Logs

```bash
# Watch backend logs in real-time
cd backend
tail -f logs/debug.log

# Or if running in terminal
# (logs will appear in the terminal where uvicorn is running)
```

### Disable Debug Mode

Edit `backend/.env`:

```bash
DEBUG_AGENT=false
```

Then restart the backend.

---

## 5. System Restart Procedures

If your system restarts, follow these steps to bring all services back online:

### Step 1: Start Docker & Database

```bash
# Start Docker Desktop (macOS)
open -a Docker

# Wait for Docker to be ready (check with)
docker ps

# Start PostgreSQL container (if not auto-started)
cd /path/to/project
docker-compose up -d
```

### Step 2: Verify Database

```bash
# Check if database is responding
docker exec studyabroad_db psql -U studyabroad -d studyabroad_db -c "SELECT 1;"

# Expected output:
#  ?column?
# ----------
#         1
```

### Step 3: Start Backend Server

```bash
cd /Users/mohanakarthikeyan/Documents/Mohan/Projects/AI_LLM/indian_abroad/backend

# Install dependencies (if first time after restart)
pip install -r requirements.txt

# Start server
uvicorn app.main:app --reload --port 8000
```

**Verify backend is running:**

```bash
curl http://localhost:8000/
# Should return: {"message": "StudyAbroad API"}
```

### Step 4: Start Frontend Server

```bash
cd /Users/mohanakarthikeyan/Documents/Mohan/Projects/AI_LLM/indian_abroad/frontend

# Install dependencies (if first time after restart)
npm install

# Clear cache and start
rm -rf node_modules/.vite
npm run dev
```

**Verify frontend is running:**

```bash
curl -I http://localhost:3001/
# Should return: HTTP/1.1 200 OK
```

### Step 5: Healthcheck

```bash
# Test full stack
# 1. Backend API
curl http://localhost:8000/

# 2. Database connection
docker exec studyabroad_db psql -U studyabroad -d studyabroad_db -c "SELECT COUNT(*) FROM users;"

# 3. Frontend
curl -I http://localhost:3001/

# 4. Test authentication
curl -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com", "password": "your_password"}'
```

### Quick Start Script

For faster restarts, use the provided script:

```bash
# Start all services with one command
bash backend/scripts/start_services.sh all
```

---

## 6. Log Monitoring

### Backend Logs

```bash
# View live backend logs
cd backend
tail -f logs/app.log

# View debug logs (if DEBUG_AGENT=true)
tail -f logs/debug.log

# View last 100 lines
tail -100 logs/app.log

# Search for errors
grep -i error logs/app.log | tail -20
```

### Frontend Logs

```bash
# Frontend logs appear in the terminal where you ran `npm run dev`
# No separate log file

# To save frontend logs to a file:
cd frontend
npm run dev 2>&1 | tee logs/frontend.log
```

### Database Logs

```bash
# View PostgreSQL logs
docker logs studyabroad_db

# Follow logs in real-time
docker logs -f studyabroad_db

# Last 50 lines
docker logs --tail 50 studyabroad_db
```

### Agent Interaction Logs

When `DEBUG_AGENT=true`, all Maya agent interactions are logged with:
- User message
- Context extracted
- System prompt sent
- Agent response
- Timestamp and request ID

View them:

```bash
cd backend
tail -f logs/debug.log | grep -A 20 "USER MESSAGE"
```

---

## 7. Troubleshooting

### Issue: Port Already in Use

**Backend (port 8000):**

```bash
# Find process using port 8000
lsof -i :8000

# Kill it
lsof -ti :8000 | xargs kill -9

# Start backend again
cd backend && uvicorn app.main:app --reload --port 8000
```

**Frontend (port 3001):**

```bash
# Find and kill process on port 3001
lsof -ti :3001 | xargs kill -9

# Start frontend again
cd frontend && npm run dev
```

### Issue: Database Connection Failed

```bash
# Check if Docker is running
docker ps

# Check if database container is up
docker ps | grep studyabroad_db

# Start database if down
docker-compose up -d

# Check database logs for errors
docker logs studyabroad_db --tail 50

# Try connecting manually
docker exec -it studyabroad_db psql -U studyabroad -d studyabroad_db
```

### Issue: Maya Has No Context

**Steps to debug:**

1. **Check if user has intake session:**

```bash
docker exec studyabroad_db psql -U studyabroad -d studyabroad_db -c \
  "SELECT id, stage_pointer, completed_at, payload
   FROM intake_sessions
   WHERE user_id = (SELECT id FROM users WHERE email = 'user@example.com');"
```

2. **Check if payload has data:**

```bash
docker exec studyabroad_db psql -U studyabroad -d studyabroad_db -c \
  "SELECT jsonb_pretty(payload)
   FROM intake_sessions
   WHERE user_id = (SELECT id FROM users WHERE email = 'user@example.com');"
```

3. **Enable debug mode** and watch context extraction:

```bash
# In backend/.env
DEBUG_AGENT=true

# Restart backend
lsof -ti :8000 | xargs kill -9
cd backend && uvicorn app.main:app --reload --port 8000

# Send a message through Maya and watch logs
tail -f logs/debug.log
```

### Issue: Frontend 404 on Session Load

**Problem:** Browser has old session ID in localStorage

**Solution:**

```bash
# In browser console (F12)
localStorage.clear()
location.reload()
```

Or manually remove the specific key:

```javascript
localStorage.removeItem('intake-wizard-storage')
location.reload()
```

### Issue: Auto-Save Not Working

**Check:**

1. **Backend logs for errors:**

```bash
cd backend
tail -50 logs/app.log | grep -i "intake"
```

2. **Network tab in browser** (F12 → Network):
   - Look for PATCH requests to `/api/intake/sessions/{id}`
   - Check if they're failing (500, 404, etc.)

3. **Check if session exists in database:**

```bash
docker exec studyabroad_db psql -U studyabroad -d studyabroad_db -c \
  "SELECT id, stage_pointer FROM intake_sessions
   WHERE id = 'SESSION_ID_FROM_BROWSER';"
```

### Issue: CORS Errors

**Check backend CORS settings:**

```bash
# In backend/app/main.py
# Verify CORS origins include your frontend URL

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3001", ...],
    ...
)
```

### Issue: Agent Response is Generic (Not Personalized)

**Enable debug mode and check:**

1. Is context being extracted?
2. Is the correct prompt version being used (v2)?
3. Does the system prompt include user context?

```bash
# In backend/.env
DEBUG_AGENT=true

# Restart backend and send a message
# Check logs for "USER CONTEXT EXTRACTED" section
tail -f logs/debug.log
```

---

## Quick Reference

### One-Command System Start

```bash
bash backend/scripts/start_services.sh all
```

### One-Command Health Check

```bash
# Backend
curl http://localhost:8000/ && echo " ✓ Backend OK"

# Database
docker exec studyabroad_db psql -U studyabroad -d studyabroad_db -c "SELECT 1;" > /dev/null && echo "✓ Database OK"

# Frontend
curl -s -o /dev/null -w "%{http_code}" http://localhost:3001/ | grep -q 200 && echo "✓ Frontend OK"
```

### Debug User Context

```bash
# Enable debug mode
echo "DEBUG_AGENT=true" >> backend/.env

# Restart backend
lsof -ti :8000 | xargs kill -9
cd backend && uvicorn app.main:app --reload --port 8000 &

# Watch logs
tail -f backend/logs/debug.log
```

---

## Contact & Support

For issues not covered here:

1. Check backend logs: `backend/logs/app.log`
2. Check database state with queries in section 2
3. Enable debug mode to trace requests
4. Review error messages in browser console (F12)

**Project paths:**
- Backend: `/Users/mohanakarthikeyan/Documents/Mohan/Projects/AI_LLM/indian_abroad/backend`
- Frontend: `/Users/mohanakarthikeyan/Documents/Mohan/Projects/AI_LLM/indian_abroad/frontend`
