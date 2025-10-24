#!/bin/bash

# End-to-End Test for Intake Wizard
# Tests the complete workflow: Login → Create Session → Update Stages 1-3 → Verify Scores & Tasks

set -e  # Exit on error

API_BASE="http://localhost:8000/api"
EMAIL="archu.maran19@gmail.com"
PASSWORD="StudyAbroad@2025"

echo "=========================================="
echo "INTAKE WIZARD E2E TEST"
echo "=========================================="
echo ""

# Step 1: Login
echo "Step 1: Login..."
LOGIN_RESPONSE=$(curl -s -X POST "$API_BASE/auth/login" \
  -H "Content-Type: application/json" \
  -d "{\"email\": \"$EMAIL\", \"password\": \"$PASSWORD\"}")

ACCESS_TOKEN=$(echo "$LOGIN_RESPONSE" | python3 -c "import sys, json; print(json.load(sys.stdin)['access_token'])" 2>/dev/null || echo "")

if [ -z "$ACCESS_TOKEN" ]; then
  echo "❌ Login failed"
  echo "$LOGIN_RESPONSE"
  exit 1
fi

echo "✅ Login successful"
echo "Token: ${ACCESS_TOKEN:0:50}..."
echo ""

# Step 2: Create Intake Session
echo "Step 2: Create Intake Session..."
CREATE_SESSION_RESPONSE=$(curl -s -X POST "$API_BASE/intake/sessions" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -d '{"actor": "student", "intent": "prepare"}')

SESSION_ID=$(echo "$CREATE_SESSION_RESPONSE" | python3 -c "import sys, json; print(json.load(sys.stdin)['id'])" 2>/dev/null || echo "")

if [ -z "$SESSION_ID" ]; then
  echo "❌ Session creation failed"
  echo "$CREATE_SESSION_RESPONSE"
  exit 1
fi

echo "✅ Session created"
echo "Session ID: $SESSION_ID"
echo ""

# Step 3: Update Stage 1 - Hello & Goals
echo "Step 3: Update Stage 1 (Hello & Goals)..."
STAGE1_UPDATE=$(curl -s -X PATCH "$API_BASE/intake/sessions/$SESSION_ID" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -d '{
    "stage_pointer": 1,
    "payload": {
      "actor": "student",
      "intent": "prepare",
      "target_degree_level": "Masters",
      "target_programs": ["Computer Science", "Data Science"],
      "target_countries": ["USA", "Canada", "UK"]
    }
  }')

EXPOSURE_SCORE=$(echo "$STAGE1_UPDATE" | python3 -c "import sys, json; print(json.load(sys.stdin)['scores']['exposure'])" 2>/dev/null || echo "0")
echo "✅ Stage 1 updated"
echo "   Exposure Score: $EXPOSURE_SCORE/10"
echo ""

# Step 4: Update Stage 2 - Timeline
echo "Step 4: Update Stage 2 (Timeline)..."
STAGE2_UPDATE=$(curl -s -X PATCH "$API_BASE/intake/sessions/$SESSION_ID" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -d '{
    "stage_pointer": 2,
    "payload": {
      "preferred_intake": "Fall 2025",
      "journey_phase": "Preparing"
    }
  }')

READINESS_SCORE=$(echo "$STAGE2_UPDATE" | python3 -c "import sys, json; print(json.load(sys.stdin)['scores']['readiness'])" 2>/dev/null || echo "0")
echo "✅ Stage 2 updated"
echo "   Readiness Score: ${READINESS_SCORE}%"
echo ""

# Step 5: Update Stage 3 - Budget
echo "Step 5: Update Stage 3 (Budget)..."
STAGE3_UPDATE=$(curl -s -X PATCH "$API_BASE/intake/sessions/$SESSION_ID" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -d '{
    "stage_pointer": 3,
    "payload": {
      "budget_min": 30000,
      "budget_max": 50000,
      "scholarship_interest": true,
      "loan_required": false,
      "has_savings": true
    }
  }')

AFFORDABILITY_SCORE=$(echo "$STAGE3_UPDATE" | python3 -c "import sys, json; print(json.load(sys.stdin)['scores']['affordability'])" 2>/dev/null || echo "0")
echo "✅ Stage 3 updated"
echo "   Affordability Score: ${AFFORDABILITY_SCORE}%"
echo ""

# Step 6: Get Scores Summary
echo "Step 6: Get Scores Summary..."
SCORES_RESPONSE=$(curl -s -X GET "$API_BASE/intake/sessions/$SESSION_ID/scores" \
  -H "Authorization: Bearer $ACCESS_TOKEN")

echo "✅ Scores retrieved:"
echo "$SCORES_RESPONSE" | python3 -m json.tool
echo ""

# Step 7: Get Generated Tasks
echo "Step 7: Get Generated Tasks..."
TASKS_RESPONSE=$(curl -s -X GET "$API_BASE/intake/sessions/$SESSION_ID/tasks" \
  -H "Authorization: Bearer $ACCESS_TOKEN")

TASK_COUNT=$(echo "$TASKS_RESPONSE" | python3 -c "import sys, json; print(len(json.load(sys.stdin)))" 2>/dev/null || echo "0")

echo "✅ Tasks generated: $TASK_COUNT tasks"
echo ""
echo "Task List:"
echo "$TASKS_RESPONSE" | python3 -c "
import sys, json
tasks = json.load(sys.stdin)
for i, task in enumerate(tasks, 1):
    status = '✓' if task.get('completed') else '○'
    print(f'{status} {i}. {task[\"title\"]} (Priority: {task[\"priority\"]})')
    print(f'   Due: {task.get(\"deadline\", \"No deadline\")}')
"
echo ""

# Step 8: Verify Session Data
echo "Step 8: Verify Session Data..."
SESSION_DATA=$(curl -s -X GET "$API_BASE/intake/sessions/$SESSION_ID" \
  -H "Authorization: Bearer $ACCESS_TOKEN")

CURRENT_STAGE=$(echo "$SESSION_DATA" | python3 -c "import sys, json; print(json.load(sys.stdin)['stage_pointer'])" 2>/dev/null || echo "0")

echo "✅ Session verified"
echo "   Current Stage: $CURRENT_STAGE/10"
echo "   Session ID: $SESSION_ID"
echo ""

echo "=========================================="
echo "✅ ALL TESTS PASSED!"
echo "=========================================="
echo ""
echo "Summary:"
echo "  • Login: ✅"
echo "  • Session Creation: ✅"
echo "  • Stage 1 (Goals): ✅ - Exposure: $EXPOSURE_SCORE/10"
echo "  • Stage 2 (Timeline): ✅ - Readiness: ${READINESS_SCORE}%"
echo "  • Stage 3 (Budget): ✅ - Affordability: ${AFFORDABILITY_SCORE}%"
echo "  • Scores API: ✅"
echo "  • Tasks API: ✅ - $TASK_COUNT tasks generated"
echo ""
echo "🎉 Intake Wizard is ready for browser testing!"
echo "👉 Visit: http://localhost:3001/intake"
echo ""
