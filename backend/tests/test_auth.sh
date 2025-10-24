#!/bin/bash

echo "Testing JWT Authentication..."
echo "=============================="
echo

# Login and get token
echo "1. Login and extract token..."
RESPONSE=$(curl -s -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com", "password": "testpassword123"}')

ACCESS_TOKEN=$(echo $RESPONSE | python3 -c "import sys, json; print(json.load(sys.stdin)['access_token'])")

echo "Token extracted: ${ACCESS_TOKEN:0:50}..."
echo

# Test protected endpoint
echo "2. Testing /api/auth/me with valid token..."
curl -s -X GET http://localhost:8000/api/auth/me \
  -H "Authorization: Bearer $ACCESS_TOKEN" | python3 -m json.tool
echo

echo "✅ JWT Authentication test complete!"
