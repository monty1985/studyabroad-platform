#!/bin/bash

# Test Profile APIs
echo "====== Testing Profile APIs ======"

echo ""
echo "1. LOGIN to get access token..."
LOGIN_RESPONSE=$(curl -s -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "archu.maran19@gmail.com", "password": "StudyAbroad@2025"}')

echo "$LOGIN_RESPONSE" | python3 -m json.tool | head -10

# Extract token using jq or python
if command -v jq &> /dev/null; then
    TOKEN=$(echo "$LOGIN_RESPONSE" | jq -r '.access_token')
else
    TOKEN=$(echo "$LOGIN_RESPONSE" | python3 -c "import sys, json; print(json.load(sys.stdin)['access_token'])")
fi

echo ""
echo "Access Token extracted: ${TOKEN:0:50}..."
echo "Token length: ${#TOKEN}"

echo ""
echo "1b. Test /api/auth/me first to verify auth works..."
curl -s -X GET http://localhost:8000/api/auth/me \
  -H "Authorization: Bearer $TOKEN" | python3 -m json.tool

echo ""
echo "2. GET /api/profile/ (should auto-create empty profile)..."
curl -s -X GET http://localhost:8000/api/profile/ \
  -H "Authorization: Bearer $TOKEN" | python3 -m json.tool

echo ""
echo "3. PUT /api/profile/ (update with test data)..."
curl -s -X PUT http://localhost:8000/api/profile/ \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "current_city": "Chennai",
    "current_country": "India",
    "ug_degree": "B.Tech",
    "ug_specialization": "Computer Science",
    "ug_university": "Anna University",
    "ug_year_of_completion": 2022,
    "ug_gpa": 8.5,
    "ielts_overall": 7.5,
    "target_countries": ["USA", "Canada"],
    "target_degree_level": "Masters"
  }' | python3 -m json.tool | head -30

echo ""
echo "4. GET /api/profile/completion (check completion status)..."
curl -s -X GET http://localhost:8000/api/profile/completion \
  -H "Authorization: Bearer $TOKEN" | python3 -m json.tool

echo ""
echo "====== Profile API Tests Complete ======"
