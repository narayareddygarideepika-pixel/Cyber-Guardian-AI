#!/bin/bash
set -e

echo "🛡️  Cyber Guardian AI — Setup Script"
echo "======================================"

# Check Node
if ! command -v node &> /dev/null; then
    echo "❌ Node.js not found. Install from https://nodejs.org (v20+)"
    exit 1
fi
echo "✅ Node.js $(node --version)"

# Check Python
if ! command -v python3 &> /dev/null; then
    echo "❌ Python 3 not found. Install from https://python.org (3.12+)"
    exit 1
fi
echo "✅ Python $(python3 --version)"

echo ""
echo "📦 Setting up Backend..."
cd backend

if [ ! -d "venv" ]; then
    python3 -m venv venv
    echo "✅ Virtual environment created"
fi

source venv/bin/activate 2>/dev/null || source venv/Scripts/activate 2>/dev/null

pip install -r requirements.txt -q
echo "✅ Backend dependencies installed"

if [ ! -f ".env" ]; then
    cp .env.example .env
    echo "✅ Backend .env created (update OPENAI_API_KEY)"
fi

cd ..

echo ""
echo "📦 Setting up Frontend..."
cd frontend
npm install --silent
echo "✅ Frontend dependencies installed"

if [ ! -f ".env.local" ]; then
    cp .env.example .env.local
    echo "✅ Frontend .env.local created"
fi

cd ..

echo ""
echo "======================================"
echo "✅ Setup complete!"
echo ""
echo "📋 Next Steps:"
echo "  1. Edit backend/.env and add your OPENAI_API_KEY"
echo "  2. Start PostgreSQL and Redis (or use Docker)"
echo "  3. Run backend:  cd backend && source venv/bin/activate && python run.py"
echo "  4. Run frontend: cd frontend && npm run dev"
echo ""
echo "🌐 Frontend: http://localhost:3000"
echo "📡 Backend:  http://localhost:8000"
echo "📖 API Docs: http://localhost:8000/docs"
echo ""
echo "🔑 Demo Login: demo@cyberguardian.ai / Demo@123"
echo ""
echo "🐳 OR use Docker: docker-compose up --build"
