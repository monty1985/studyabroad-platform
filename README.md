# StudyAbroad.com - AI-Powered Study Abroad Platform

A comprehensive, India-focused study abroad platform with AI-powered guidance, inspired by the TurboTax approach to simplifying complex processes.

## Features

### MVP (Current)
- **Landing Page**: Beautiful split-screen design with login and hero section
- **Authentication**: Secure JWT-based auth with email/password + social login (UI ready)
- **User Profile**: Comprehensive student profile management
- **AI Counselor**: Integration with existing RAG agent for personalized guidance

### Future Phases
- Document vault with OCR
- Process pipelines and checklists
- Consultant portal
- SOP/LOR builders
- Financial planning tools
- And more...

## Tech Stack

### Frontend
- React 18 + TypeScript
- Vite (build tool)
- Tailwind CSS (styling)
- React Router (routing)
- React Hook Form + Zod (form validation)
- Axios (API client)

### Backend
- FastAPI (Python)
- PostgreSQL (database)
- SQLAlchemy (ORM)
- JWT authentication
- LangChain (RAG integration)

### Infrastructure
- Docker Compose (local development)
- PostgreSQL 15

## Project Structure

```
indian_abroad/
├── frontend/           # React frontend
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── ...
│   └── package.json
│
├── backend/            # FastAPI backend
│   ├── app/
│   │   ├── api/        # API routes
│   │   ├── models/     # Database models
│   │   ├── schemas/    # Pydantic schemas
│   │   ├── services/   # Business logic
│   │   └── core/       # Config, security, database
│   └── requirements.txt
│
├── docs/
│   └── GOAL_DOCUMENT.md  # Comprehensive requirements
│
├── docker-compose.yml  # PostgreSQL setup
└── README.md           # This file
```

## Getting Started

### Prerequisites
- Python 3.10+
- Node.js 18+
- Docker & Docker Compose
- OpenAI API key

### 1. Clone and Setup

```bash
cd /Users/mohanakarthikeyan/Documents/Mohan/Projects/AI_LLM/indian_abroad
```

### 2. Start PostgreSQL Database

```bash
docker-compose up -d
```

This will start PostgreSQL on `localhost:5432` with:
- Database: `studyabroad_db`
- User: `studyabroad`
- Password: `studyabroad123`

Verify it's running:
```bash
docker ps
```

### 3. Setup Backend

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure environment variables
# Edit backend/.env and add your OpenAI API key

# Run the backend
uvicorn app.main:app --reload --port 8000
```

Backend will be available at: `http://localhost:8000`
API docs: `http://localhost:8000/api/docs`

### 4. Setup Frontend

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

Frontend will be available at: `http://localhost:3000`

## API Endpoints

### Authentication (`/api/auth`)
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - Logout

### User Profile (`/api/profile`)
- `GET /api/profile` - Get user profile
- `PUT /api/profile` - Update profile
- `GET /api/profile/completion` - Get completion percentage

### Chat/Counselor (`/api/chat`)
- `POST /api/chat/conversations` - Create conversation
- `GET /api/chat/conversations` - List conversations
- `POST /api/chat/conversations/{id}/messages` - Send message (streaming)

## Development Workflow

### Frontend Development
```bash
cd frontend
npm run dev  # Starts on localhost:3000
```

### Backend Development
```bash
cd backend
source venv/bin/activate
uvicorn app.main:app --reload --port 8000
```

### Database Migrations (TODO)
```bash
cd backend
alembic revision --autogenerate -m "description"
alembic upgrade head
```

## Testing the Application

### 1. Test Landing Page
1. Open `http://localhost:3000`
2. You should see the beautiful split-screen landing page
3. Left side: Dark navy with login form
4. Right side: Cream background with hero content

### 2. Test Registration
```bash
curl -X POST http://localhost:8000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "testpassword123",
    "name": "Test User"
  }'
```

### 3. Test Login
```bash
curl -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "testpassword123"
  }'
```

You'll receive a JWT token in the response.

## Environment Variables

### Backend (.env)
```env
DATABASE_URL=postgresql://studyabroad:studyabroad123@localhost:5432/studyabroad_db
SECRET_KEY=your-secret-key
OPENAI_API_KEY=sk-your-key
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:5173
```

## Troubleshooting

### Database Connection Issues
```bash
# Check if PostgreSQL is running
docker ps

# Check logs
docker logs studyabroad_db

# Restart database
docker-compose restart
```

### Frontend Port Conflict
If port 3000 is busy, edit `frontend/vite.config.ts`:
```typescript
server: {
  port: 5173,  // Change to any available port
}
```

### Backend Import Errors
Make sure you're in the virtual environment:
```bash
source venv/bin/activate
which python  # Should point to venv/bin/python
```

## Next Steps

See `docs/GOAL_DOCUMENT.md` for the complete roadmap.

### Immediate Next Steps:
1. ✅ Landing page (DONE)
2. ✅ Backend structure (DONE)
3. ✅ Authentication API (DONE)
4. 🔲 Connect frontend to backend API
5. 🔲 Registration/Login pages
6. 🔲 User profile management
7. 🔲 AI counselor integration

## Contributing

This is a private project. For questions or issues, contact the development team.

## License

Proprietary - All rights reserved.

---

**Built with ❤️ for Indian students pursuing global education**
