@echo off
echo 🛡️  Cyber Guardian AI - Windows Setup
echo =======================================

echo Checking Node.js...
node --version || (echo Node.js not found. Install from nodejs.org && exit /b 1)

echo Checking Python...
python --version || (echo Python not found. Install from python.org && exit /b 1)

echo.
echo Setting up Backend...
cd backend
if not exist venv (python -m venv venv)
call venv\Scripts\activate.bat
pip install -r requirements.txt -q
if not exist .env (copy .env.example .env)
cd ..

echo.
echo Setting up Frontend...
cd frontend
npm install
if not exist .env.local (copy .env.example .env.local)
cd ..

echo.
echo =======================================
echo Setup complete!
echo.
echo Next steps:
echo   1. Edit backend\.env and add OPENAI_API_KEY
echo   2. Start PostgreSQL and Redis
echo   3. Backend: cd backend ^& venv\Scripts\activate ^& python run.py
echo   4. Frontend: cd frontend ^& npm run dev
echo.
echo Demo Login: demo@cyberguardian.ai / Demo@123
