-- ==========================================
-- StudyAbroad Platform - Debug SQL Queries
-- ==========================================
-- Quick reference queries for debugging and monitoring
-- Usage: docker exec studyabroad_db psql -U studyabroad -d studyabroad_db -f /path/to/debug_queries.sql

-- ==========================================
-- 1. USER QUERIES
-- ==========================================

-- Find user by email
-- REPLACE: 'user@example.com' with actual email
SELECT id, email, name, phone, is_active, is_verified, created_at, updated_at
FROM users
WHERE email = 'user@example.com';

-- List all users with profile completion status
SELECT
    u.email,
    u.name,
    u.is_verified,
    CASE
        WHEN p.id IS NOT NULL THEN 'Has Profile'
        ELSE 'No Profile'
    END as profile_status,
    CASE
        WHEN i.completed_at IS NOT NULL THEN 'Intake Complete'
        WHEN i.id IS NOT NULL THEN 'Intake In Progress'
        ELSE 'No Intake'
    END as intake_status,
    u.created_at
FROM users u
LEFT JOIN user_profiles p ON u.id = p.user_id
LEFT JOIN LATERAL (
    SELECT id, completed_at
    FROM intake_sessions
    WHERE user_id = u.id
    ORDER BY created_at DESC
    LIMIT 1
) i ON true
ORDER BY u.created_at DESC
LIMIT 20;

-- ==========================================
-- 2. USER PROFILE QUERIES
-- ==========================================

-- Get complete user profile with test scores
-- REPLACE: 'user@example.com' with actual email
SELECT
    u.email,
    u.name,
    p.ug_degree,
    p.ug_specialization,
    p.ug_university,
    p.ug_gpa,
    p.gre_total,
    p.gre_verbal,
    p.gre_quant,
    p.gre_awa,
    p.toefl_total,
    p.ielts_overall,
    p.work_years,
    p.company_name,
    p.job_title,
    p.target_countries,
    p.target_programs,
    p.target_degree_level,
    p.journey_phase,
    p.updated_at
FROM users u
LEFT JOIN user_profiles p ON u.id = p.user_id
WHERE u.email = 'user@example.com';

-- ==========================================
-- 3. INTAKE SESSION QUERIES
-- ==========================================

-- Get user's most recent intake session with payload
-- REPLACE: 'user@example.com' with actual email
SELECT
    u.email,
    i.id as session_id,
    i.stage_pointer,
    i.actor,
    i.intent,
    i.completed_at,
    jsonb_pretty(i.payload) as payload_data,
    jsonb_pretty(i.scores) as scores_data,
    i.created_at,
    i.updated_at
FROM users u
JOIN intake_sessions i ON u.id = i.user_id
WHERE u.email = 'user@example.com'
ORDER BY i.created_at DESC
LIMIT 1;

-- Check payload structure for a specific session
-- REPLACE: 'session-id-here' with actual session UUID
SELECT
    id,
    stage_pointer,
    actor,
    intent,
    completed_at,
    jsonb_object_keys(payload) as payload_keys,
    jsonb_pretty(payload) as full_payload
FROM intake_sessions
WHERE id = 'session-id-here';

-- List all intake sessions with completion status
SELECT
    u.email,
    i.id,
    i.stage_pointer,
    i.actor,
    i.intent,
    CASE
        WHEN i.completed_at IS NOT NULL THEN 'Completed'
        ELSE 'In Progress'
    END as status,
    i.scores->>'readiness' as readiness_score,
    i.scores->>'exposure' as exposure_score,
    i.scores->>'affordability' as affordability_score,
    i.created_at
FROM intake_sessions i
JOIN users u ON i.user_id = u.id
ORDER BY i.created_at DESC
LIMIT 20;

-- ==========================================
-- 4. CONVERSATION QUERIES
-- ==========================================

-- Get user's conversations with message counts
-- REPLACE: 'user@example.com' with actual email
SELECT
    c.id,
    c.title,
    c.created_at,
    c.updated_at,
    COUNT(m.id) as message_count,
    MAX(m.created_at) as last_message_at
FROM conversations c
LEFT JOIN messages m ON c.id = m.conversation_id
WHERE c.user_id = (SELECT id FROM users WHERE email = 'user@example.com')
GROUP BY c.id
ORDER BY c.updated_at DESC;

-- View full conversation with all messages
-- REPLACE: 'conversation-id-here' with actual conversation UUID
SELECT
    c.title,
    m.role,
    m.content,
    m.created_at
FROM conversations c
JOIN messages m ON c.id = m.conversation_id
WHERE c.id = 'conversation-id-here'
ORDER BY m.created_at ASC;

-- Get last N messages from a conversation
-- REPLACE: 'conversation-id-here' with actual conversation UUID
SELECT
    role,
    LEFT(content, 100) as content_preview,
    LENGTH(content) as content_length,
    created_at
FROM messages
WHERE conversation_id = 'conversation-id-here'
ORDER BY created_at DESC
LIMIT 10;

-- Find conversations by keyword in messages
-- REPLACE: 'search-term' with your search keyword
SELECT DISTINCT
    c.id,
    c.title,
    u.email,
    m.content,
    m.created_at
FROM conversations c
JOIN messages m ON c.id = m.conversation_id
JOIN users u ON c.user_id = u.id
WHERE m.content ILIKE '%search-term%'
ORDER BY m.created_at DESC
LIMIT 20;

-- ==========================================
-- 5. CONTEXT DEBUGGING QUERIES
-- ==========================================

-- Complete context view for Maya (combines profile + intake)
-- REPLACE: 'user@example.com' with actual email
SELECT
    u.email,
    u.name,
    '=== PROFILE DATA ===' as section1,
    p.ug_degree,
    p.ug_specialization,
    p.ug_gpa,
    p.gre_total,
    p.toefl_total,
    p.ielts_overall,
    p.work_years,
    p.company_name,
    p.job_title,
    p.target_countries as profile_countries,
    p.target_programs as profile_programs,
    '=== INTAKE DATA ===' as section2,
    i.actor,
    i.intent,
    i.stage_pointer,
    i.completed_at,
    jsonb_pretty(i.scores) as readiness_scores,
    '=== INTAKE PAYLOAD ===' as section3,
    jsonb_pretty(i.payload) as intake_payload
FROM users u
LEFT JOIN user_profiles p ON u.id = p.user_id
LEFT JOIN LATERAL (
    SELECT *
    FROM intake_sessions
    WHERE user_id = u.id
    ORDER BY created_at DESC
    LIMIT 1
) i ON true
WHERE u.email = 'user@example.com';

-- Check what context data is available for each user
SELECT
    u.email,
    u.name,
    CASE WHEN p.id IS NOT NULL THEN '✓' ELSE '✗' END as has_profile,
    CASE WHEN p.gre_total IS NOT NULL THEN '✓' ELSE '✗' END as has_gre,
    CASE WHEN p.toefl_total IS NOT NULL OR p.ielts_overall IS NOT NULL THEN '✓' ELSE '✗' END as has_english_test,
    CASE WHEN i.id IS NOT NULL THEN '✓' ELSE '✗' END as has_intake,
    CASE WHEN i.completed_at IS NOT NULL THEN '✓' ELSE '✗' END as intake_complete,
    i.stage_pointer as stage,
    i.scores->>'readiness' as readiness
FROM users u
LEFT JOIN user_profiles p ON u.id = p.user_id
LEFT JOIN LATERAL (
    SELECT *
    FROM intake_sessions
    WHERE user_id = u.id
    ORDER BY created_at DESC
    LIMIT 1
) i ON true
ORDER BY u.created_at DESC
LIMIT 20;

-- ==========================================
-- 6. DATA QUALITY CHECKS
-- ==========================================

-- Find incomplete intake sessions (not completed but old)
SELECT
    u.email,
    i.id,
    i.stage_pointer,
    i.created_at,
    i.updated_at,
    AGE(NOW(), i.updated_at) as age
FROM intake_sessions i
JOIN users u ON i.user_id = u.id
WHERE i.completed_at IS NULL
  AND i.updated_at < NOW() - INTERVAL '7 days'
ORDER BY i.updated_at DESC;

-- Find users with empty intake payloads
SELECT
    u.email,
    i.id,
    i.stage_pointer,
    i.completed_at,
    i.payload
FROM users u
JOIN intake_sessions i ON u.id = i.user_id
WHERE i.payload = '{}'::jsonb
   OR i.payload IS NULL
ORDER BY i.updated_at DESC;

-- Find conversations with no messages
SELECT
    c.id,
    u.email,
    c.title,
    c.created_at,
    COUNT(m.id) as message_count
FROM conversations c
JOIN users u ON c.user_id = u.id
LEFT JOIN messages m ON c.id = m.conversation_id
GROUP BY c.id, u.email, c.title, c.created_at
HAVING COUNT(m.id) = 0
ORDER BY c.created_at DESC;

-- ==========================================
-- 7. STATISTICS & ANALYTICS
-- ==========================================

-- User registration statistics
SELECT
    DATE(created_at) as registration_date,
    COUNT(*) as new_users,
    SUM(CASE WHEN is_verified THEN 1 ELSE 0 END) as verified_users
FROM users
WHERE created_at > NOW() - INTERVAL '30 days'
GROUP BY DATE(created_at)
ORDER BY registration_date DESC;

-- Intake completion rate
SELECT
    COUNT(*) as total_sessions,
    SUM(CASE WHEN completed_at IS NOT NULL THEN 1 ELSE 0 END) as completed,
    ROUND(100.0 * SUM(CASE WHEN completed_at IS NOT NULL THEN 1 ELSE 0 END) / COUNT(*), 2) as completion_rate,
    ROUND(AVG(stage_pointer), 1) as avg_stage_reached
FROM intake_sessions;

-- Average readiness scores
SELECT
    ROUND(AVG((scores->>'readiness')::int), 1) as avg_readiness,
    ROUND(AVG((scores->>'exposure')::int), 1) as avg_exposure,
    ROUND(AVG((scores->>'affordability')::int), 1) as avg_affordability,
    COUNT(*) as total_sessions
FROM intake_sessions
WHERE scores IS NOT NULL
  AND completed_at IS NOT NULL;

-- Most popular target countries
SELECT
    UNNEST(target_countries) as country,
    COUNT(*) as count
FROM user_profiles
WHERE target_countries IS NOT NULL
GROUP BY country
ORDER BY count DESC;

-- Conversation activity
SELECT
    DATE(m.created_at) as date,
    COUNT(DISTINCT c.user_id) as active_users,
    COUNT(DISTINCT c.id) as active_conversations,
    COUNT(m.id) as total_messages,
    ROUND(AVG(LENGTH(m.content)), 0) as avg_message_length
FROM messages m
JOIN conversations c ON m.conversation_id = c.id
WHERE m.created_at > NOW() - INTERVAL '30 days'
GROUP BY DATE(m.created_at)
ORDER BY date DESC;

-- ==========================================
-- 8. CLEANUP QUERIES (USE WITH CAUTION!)
-- ==========================================

-- Delete a specific intake session
-- REPLACE: 'session-id-here' with actual session UUID
-- DELETE FROM intake_sessions WHERE id = 'session-id-here';

-- Delete a specific conversation and its messages
-- REPLACE: 'conversation-id-here' with actual conversation UUID
-- DELETE FROM messages WHERE conversation_id = 'conversation-id-here';
-- DELETE FROM conversations WHERE id = 'conversation-id-here';

-- Delete incomplete intake sessions older than 30 days
-- DELETE FROM intake_sessions
-- WHERE completed_at IS NULL
--   AND updated_at < NOW() - INTERVAL '30 days';

-- ==========================================
-- USAGE EXAMPLES
-- ==========================================

-- Run all queries:
-- docker exec studyabroad_db psql -U studyabroad -d studyabroad_db -f backend/scripts/debug_queries.sql

-- Run a specific query:
-- docker exec studyabroad_db psql -U studyabroad -d studyabroad_db -c "SELECT email, name FROM users WHERE email = 'user@example.com';"

-- Interactive mode:
-- docker exec -it studyabroad_db psql -U studyabroad -d studyabroad_db
