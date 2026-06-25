# 🛡️ Cyber Guardian AI — Personal Cybersecurity Command Center

> Protect. Detect. Learn. Secure.

An enterprise-grade AI-powered cybersecurity platform that helps you detect fraud, scan phishing URLs, analyze passwords, check resume privacy, and build your cybersecurity career.

---

## 🚀 Quick Start (Local Development)

### Prerequisites
- Node.js 20+
- Python 3.12+
- PostgreSQL 16+
- Redis 7+

### 1. Clone & Setup

```bash
cd cyber-guardian
```

### 2. Backend Setup

```bash
cd backend
python -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
# Edit .env and add your OPENAI_API_KEY
uvicorn app.main:app --reload --port 8000
```

### 3. Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000

### 4. Demo Login

- **Email:** demo@cyberguardian.ai  
- **Password:** Demo@123

> Or register a new account — no email verification required in demo mode.

---

## 🐳 Docker Compose (All-in-one)

```bash
# Copy env and add your OpenAI key
cp backend/.env.example backend/.env
# Edit OPENAI_API_KEY in backend/.env

docker-compose up --build
```

Frontend: http://localhost:3000  
Backend API: http://localhost:8000  
API Docs: http://localhost:8000/docs

---

## 🏗️ Architecture

```
cyber-guardian/
├── frontend/               # Next.js 15 + TypeScript + Tailwind
│   └── src/
│       ├── app/            # App Router pages
│       │   ├── auth/       # Login, Register, Forgot Password
│       │   └── dashboard/  # All dashboard pages
│       ├── components/     # Reusable UI components
│       ├── lib/            # API client, utilities
│       ├── store/          # Zustand state management
│       └── types/          # TypeScript definitions
│
├── backend/                # FastAPI + Python 3.12
│   └── app/
│       ├── api/v1/         # REST API endpoints
│       ├── core/           # Config, security, database
│       ├── models/         # SQLAlchemy ORM models
│       ├── schemas/        # Pydantic schemas
│       └── services/       # Business logic
│
└── docker-compose.yml      # Full stack deployment
```

---

## 🛡️ Features

| Module | Description |
|--------|-------------|
| 🔍 Fraud Detector | Analyzes SMS/WhatsApp/email for scams using AI |
| 🔗 Phishing Scanner | Detects malicious URLs with pattern analysis |
| 🔐 Password Analyzer | Entropy analysis with strength scoring |
| 📄 Resume Checker | PII detection in PDF/DOCX resumes |
| 📁 File Scanner | Security risks in documents |
| 🤖 AI Coach | Conversational security advisor (GPT-4) |
| 🗺️ Cyber Roadmap | Personalized career path generator |
| 📡 Threat Intel | Live cybersecurity threat feed |
| 📚 Learning Hub | Courses and quizzes |

---

## 🔧 Environment Variables

### Backend `.env`
```env
SECRET_KEY=your-secret-key-min-32-chars
DATABASE_URL=postgresql+asyncpg://postgres:password@localhost:5432/cyberguardian
REDIS_URL=redis://localhost:6379/0
OPENAI_API_KEY=sk-your-key-here
OPENAI_MODEL=gpt-4o-mini
ALLOWED_ORIGINS=http://localhost:3000
```

### Frontend `.env.local`
```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/auth/register` | Create account |
| POST | `/api/v1/auth/login` | Login |
| GET | `/api/v1/auth/me` | Get profile |
| POST | `/api/v1/security/fraud-detect` | Analyze fraud |
| POST | `/api/v1/security/phishing-scan` | Scan URL |
| POST | `/api/v1/security/password-analyze` | Analyze password |
| POST | `/api/v1/security/resume-scan` | Scan resume |
| POST | `/api/v1/security/file-scan` | Scan file |
| POST | `/api/v1/ai/chat` | AI Coach chat |
| POST | `/api/v1/ai/roadmap` | Generate roadmap |
| GET | `/api/v1/dashboard/stats` | Dashboard stats |
| GET | `/api/v1/threats` | Threat feed |

Full API docs at: http://localhost:8000/docs

---

## 🚢 Production Deployment

- **Frontend:** Vercel
- **Backend:** Railway or Render
- **Database:** Neon PostgreSQL
- **Cache:** Redis Cloud

Set environment variables in each platform dashboard.

---

## 🔑 Tech Stack

- **Frontend:** Next.js 15, TypeScript, Tailwind CSS, Zustand, React Query, Recharts
- **Backend:** FastAPI, Python 3.12, SQLAlchemy, Alembic
- **Database:** PostgreSQL
- **Cache:** Redis
- **AI:** OpenAI GPT-4o-mini
- **Auth:** JWT (access + refresh tokens)

---

© 2024 Cyber Guardian AI. Enterprise-grade security for everyone.
