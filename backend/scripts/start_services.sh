#!/bin/bash

# ==========================================
# StudyAbroad Platform - Service Startup Script
# ==========================================
# Starts backend, frontend, or all services with health checks
#
# Usage:
#   bash backend/scripts/start_services.sh [backend|frontend|all]
#
# Examples:
#   bash backend/scripts/start_services.sh backend   # Start only backend
#   bash backend/scripts/start_services.sh frontend  # Start only frontend
#   bash backend/scripts/start_services.sh all       # Start all services
#   bash backend/scripts/start_services.sh           # Start all services (default)

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Project root directory
PROJECT_ROOT="/Users/mohanakarthikeyan/Documents/Mohan/Projects/AI_LLM/indian_abroad"

# ==========================================
# Helper Functions
# ==========================================

print_header() {
    echo -e "${BLUE}================================${NC}"
    echo -e "${BLUE}$1${NC}"
    echo -e "${BLUE}================================${NC}"
}

print_success() {
    echo -e "${GREEN}✓ $1${NC}"
}

print_error() {
    echo -e "${RED}✗ $1${NC}"
}

print_info() {
    echo -e "${YELLOW}ℹ $1${NC}"
}

check_port() {
    local port=$1
    if lsof -Pi :$port -sTCP:LISTEN -t >/dev/null 2>&1 ; then
        return 0  # Port is in use
    else
        return 1  # Port is free
    fi
}

wait_for_service() {
    local url=$1
    local service_name=$2
    local max_attempts=30
    local attempt=1

    print_info "Waiting for $service_name to start..."

    while [ $attempt -le $max_attempts ]; do
        if curl -s -o /dev/null -w "%{http_code}" "$url" | grep -q "200\|301\|302"; then
            print_success "$service_name is running!"
            return 0
        fi
        echo -n "."
        sleep 1
        attempt=$((attempt + 1))
    done

    echo ""
    print_error "$service_name failed to start within ${max_attempts}s"
    return 1
}

# ==========================================
# Database Functions
# ==========================================

check_database() {
    print_header "Checking Database"

    # Check if Docker is running
    if ! docker ps >/dev/null 2>&1; then
        print_error "Docker is not running. Please start Docker Desktop."
        return 1
    fi

    # Check if database container is running
    if ! docker ps | grep -q studyabroad_db; then
        print_error "Database container is not running."
        print_info "Starting database container..."
        cd "$PROJECT_ROOT"
        docker-compose up -d
        sleep 3
    fi

    # Test database connection
    if docker exec studyabroad_db psql -U studyabroad -d studyabroad_db -c "SELECT 1;" >/dev/null 2>&1; then
        print_success "Database is ready"
        return 0
    else
        print_error "Database connection failed"
        return 1
    fi
}

# ==========================================
# Backend Functions
# ==========================================

start_backend() {
    print_header "Starting Backend Server"

    # Check if already running
    if check_port 8000; then
        print_info "Backend is already running on port 8000"
        print_info "Stopping existing backend..."
        lsof -ti :8000 | xargs kill -9 2>/dev/null || true
        sleep 2
    fi

    # Navigate to backend directory
    cd "$PROJECT_ROOT/backend"

    # Check if virtual environment exists
    if [ ! -d "venv" ] && [ ! -d "../venv" ]; then
        print_info "Virtual environment not found. Using system Python."
    fi

    # Check if dependencies are installed
    if ! python -c "import fastapi" 2>/dev/null; then
        print_info "Installing backend dependencies..."
        pip install -r requirements.txt
    fi

    # Start backend server
    print_info "Starting uvicorn on port 8000..."
    uvicorn app.main:app --reload --port 8000 > /dev/null 2>&1 &
    local backend_pid=$!

    # Wait for backend to be ready
    if wait_for_service "http://localhost:8000/" "Backend"; then
        print_success "Backend started successfully (PID: $backend_pid)"
        echo -e "${GREEN}   URL: http://localhost:8000${NC}"
        echo -e "${GREEN}   Docs: http://localhost:8000/docs${NC}"
        return 0
    else
        print_error "Backend failed to start"
        return 1
    fi
}

# ==========================================
# Frontend Functions
# ==========================================

start_frontend() {
    print_header "Starting Frontend Server"

    # Check if already running
    if check_port 3001; then
        print_info "Frontend is already running on port 3001"
        print_info "Stopping existing frontend..."
        lsof -ti :3001 | xargs kill -9 2>/dev/null || true
        sleep 2
    fi

    # Navigate to frontend directory
    cd "$PROJECT_ROOT/frontend"

    # Check if node_modules exists
    if [ ! -d "node_modules" ]; then
        print_info "Installing frontend dependencies..."
        npm install
    fi

    # Clear Vite cache
    print_info "Clearing Vite cache..."
    rm -rf node_modules/.vite

    # Start frontend server
    print_info "Starting Vite dev server on port 3001..."
    npm run dev > /dev/null 2>&1 &
    local frontend_pid=$!

    # Wait for frontend to be ready
    if wait_for_service "http://localhost:3001/" "Frontend"; then
        print_success "Frontend started successfully (PID: $frontend_pid)"
        echo -e "${GREEN}   URL: http://localhost:3001${NC}"
        return 0
    else
        print_error "Frontend failed to start"
        return 1
    fi
}

# ==========================================
# Health Check Function
# ==========================================

run_health_check() {
    print_header "Running Health Checks"

    local all_healthy=true

    # Check database
    if docker exec studyabroad_db psql -U studyabroad -d studyabroad_db -c "SELECT 1;" >/dev/null 2>&1; then
        print_success "Database: Healthy"
    else
        print_error "Database: Unhealthy"
        all_healthy=false
    fi

    # Check backend
    if curl -s -o /dev/null -w "%{http_code}" "http://localhost:8000/" | grep -q "200"; then
        print_success "Backend: Healthy"
    else
        print_error "Backend: Unhealthy"
        all_healthy=false
    fi

    # Check frontend
    if curl -s -o /dev/null -w "%{http_code}" "http://localhost:3001/" | grep -q "200"; then
        print_success "Frontend: Healthy"
    else
        print_error "Frontend: Unhealthy"
        all_healthy=false
    fi

    echo ""
    if $all_healthy; then
        print_success "All services are healthy!"
        return 0
    else
        print_error "Some services are unhealthy. Check logs for details."
        return 1
    fi
}

# ==========================================
# Main Script
# ==========================================

main() {
    local mode=${1:-all}  # Default to 'all' if no argument provided

    echo ""
    print_header "StudyAbroad Platform - Service Startup"
    echo ""

    case $mode in
        backend)
            check_database || exit 1
            start_backend || exit 1
            ;;
        frontend)
            start_frontend || exit 1
            ;;
        all)
            check_database || exit 1
            start_backend || exit 1
            echo ""
            start_frontend || exit 1
            echo ""
            run_health_check
            ;;
        health)
            run_health_check
            ;;
        *)
            echo "Usage: $0 [backend|frontend|all|health]"
            echo ""
            echo "Options:"
            echo "  backend   - Start only backend server"
            echo "  frontend  - Start only frontend server"
            echo "  all       - Start all services (default)"
            echo "  health    - Run health checks on running services"
            exit 1
            ;;
    esac

    echo ""
    print_success "Startup complete!"
    echo ""
    print_info "To view logs:"
    echo "  Backend:  cd $PROJECT_ROOT/backend && tail -f logs/app.log"
    echo "  Frontend: Check the terminal where npm run dev is running"
    echo ""
    print_info "To stop services:"
    echo "  Backend:  lsof -ti :8000 | xargs kill -9"
    echo "  Frontend: lsof -ti :3001 | xargs kill -9"
    echo ""
}

# Run main function with all arguments
main "$@"
