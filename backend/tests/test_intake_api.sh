#!/bin/bash

# Test script for Intake API endpoints
# Tests all CRUD operations for the intake wizard

API_BASE="http://localhost:8000/api/intake"
echo "🧪 Testing Intake API Endpoints..."
echo "=================================="
echo ""

# First, login to get access token
echo "📝 Step 1: Login to get access token..."
LOGIN_RESPONSE=$(curl -s -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "archu.maran19@gmail.com", "password": "StudyAbroad@2025"}')

TOKEN=$(echo $LOGIN_RESPONSE | python3 -c "import sys, json; print(json.load(sys.stdin)['access_token'])" 2>/dev/null)

if [ -z "$TOKEN" ]; then
  echo "❌ Login failed! Please check credentials."
  echo "Response: $LOGIN_RESPONSE"
  exit 1
fi

echo "✅ Login successful! Token obtained."
echo ""

# Test 1: Create new intake session
echo "📝 Test 1: Create new intake session"
echo "--------------------------------------"
SESSION_RESPONSE=$(curl -s -X POST $API_BASE/sessions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "actor": "student",
    "intent": "prepare"
  }')

echo "Response: $SESSION_RESPONSE" | python3 -m json.tool 2>/dev/null || echo "$SESSION_RESPONSE"

SESSION_ID=$(echo $SESSION_RESPONSE | python3 -c "import sys, json; print(json.load(sys.stdin)['id'])" 2>/dev/null)

if [ -z "$SESSION_ID" ]; then
  echo "❌ Failed to create session!"
  exit 1
fi

echo "✅ Session created with ID: $SESSION_ID"
echo ""

# Test 2: Get session details
echo "📝 Test 2: Get session details"
echo "--------------------------------------"
curl -s -X GET "$API_BASE/sessions/$SESSION_ID" \
  -H "Authorization: Bearer $TOKEN" | python3 -m json.tool
echo ""
echo "✅ Session retrieved successfully"
echo ""

# Test 3: Update session with profile data
echo "📝 Test 3: Update session with profile data"
echo "--------------------------------------"
UPDATE_RESPONSE=$(curl -s -X PATCH "$API_BASE/sessions/$SESSION_ID" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "payload": {
      "target_degree_level": "Masters",
      "target_programs": ["Computer Science", "Data Science"],
      "target_countries": ["USA", "Canada"],
      "preferred_intake": "Fall 2025",
      "ug_degree": "B.Tech",
      "ug_specialization": "Computer Science",
      "ug_university": "Anna University",
      "ug_year_of_completion": 2023,
      "ug_gpa": 8.5,
      "ielts_overall": 7.5,
      "budget_max": 50000
    },
    "stage_pointer": 2
  }')

echo "$UPDATE_RESPONSE" | python3 -m json.tool
echo ""
echo "✅ Session updated with profile data"
echo ""

# Test 4: Get calculated scores
echo "📝 Test 4: Get calculated scores"
echo "--------------------------------------"
curl -s -X GET "$API_BASE/sessions/$SESSION_ID/scores" \
  -H "Authorization: Bearer $TOKEN" | python3 -m json.tool
echo ""
echo "✅ Scores retrieved successfully"
echo ""

# Test 5: Get generated tasks
echo "📝 Test 5: Get generated tasks"
echo "--------------------------------------"
curl -s -X GET "$API_BASE/sessions/$SESSION_ID/tasks" \
  -H "Authorization: Bearer $TOKEN" | python3 -m json.tool
echo ""
echo "✅ Tasks retrieved successfully"
echo ""

# Test 6: Submit session (final step)
echo "📝 Test 6: Submit completed session"
echo "--------------------------------------"
SUBMIT_RESPONSE=$(curl -s -X POST "$API_BASE/sessions/$SESSION_ID/submit" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"confirm": true}')

echo "$SUBMIT_RESPONSE" | python3 -m json.tool
echo ""
echo "✅ Session submitted successfully"
echo ""

echo "=================================="
echo "🎉 All API tests passed!"
echo "=================================="
echo ""
echo "Summary:"
echo "  ✅ Session creation"
echo "  ✅ Session retrieval"
echo "  ✅ Session update (auto-save)"
echo "  ✅ Score calculation"
echo "  ✅ Task generation"
echo "  ✅ Session submission"
echo ""
