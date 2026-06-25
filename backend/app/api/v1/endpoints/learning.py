from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.core.security import decode_token
from app.services.auth_service import get_current_user

router = APIRouter()
security = HTTPBearer()

LEARNING_PATHS = [
    {"id": "1", "title": "Cybersecurity Fundamentals", "description": "Core concepts every security professional must know", "level": "beginner", "duration": "4 weeks", "topics": ["CIA Triad", "Network Security", "Cryptography", "Access Control", "Incident Response"], "progress": 0},
    {"id": "2", "title": "Ethical Hacking Basics", "description": "Learn penetration testing methodologies and tools", "level": "intermediate", "duration": "8 weeks", "topics": ["Reconnaissance", "Scanning", "Exploitation", "Post-Exploitation", "Reporting"], "progress": 0},
    {"id": "3", "title": "Cloud Security Essentials", "description": "Secure AWS, Azure, and GCP environments", "level": "intermediate", "duration": "6 weeks", "topics": ["IAM", "Network Security Groups", "Data Encryption", "Compliance", "CSPM"], "progress": 0},
    {"id": "4", "title": "SOC Analyst Training", "description": "Build skills for a Security Operations Center role", "level": "beginner", "duration": "10 weeks", "topics": ["SIEM", "Log Analysis", "Threat Detection", "Triage", "Playbooks"], "progress": 0},
]

QUIZ_QUESTIONS = [
    {"id": "q1", "question": "What does CIA stand for in cybersecurity?", "options": ["Central Intelligence Agency", "Confidentiality, Integrity, Availability", "Cyber Incident Analysis", "Critical Infrastructure Assessment"], "correct_answer": 1, "explanation": "The CIA Triad: Confidentiality, Integrity, Availability.", "category": "fundamentals"},
    {"id": "q2", "question": "Which attack relays communications between two parties without their knowledge?", "options": ["Phishing", "SQL Injection", "Man-in-the-Middle", "DDoS"], "correct_answer": 2, "explanation": "Man-in-the-Middle (MITM) attacks intercept communications secretly.", "category": "attacks"},
    {"id": "q3", "question": "What is the primary purpose of a firewall?", "options": ["Encrypt traffic", "Monitor and control network traffic", "Detect malware", "Backup data"], "correct_answer": 1, "explanation": "A firewall monitors and controls network traffic based on security rules.", "category": "fundamentals"},
    {"id": "q4", "question": "What does 2FA stand for?", "options": ["Two-Factor Authentication", "Two-File Access", "Threat and Fraud Analysis", "Two-Form Authorization"], "correct_answer": 0, "explanation": "Two-Factor Authentication requires two different authentication factors.", "category": "authentication"},
    {"id": "q5", "question": "Which is an example of social engineering?", "options": ["SQL injection", "Brute force", "Phishing email impersonating a bank", "Port scanning"], "correct_answer": 2, "explanation": "Phishing emails impersonating organizations are classic social engineering.", "category": "social-engineering"},
]


async def get_current_user_dep(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: AsyncSession = Depends(get_db)
):
    token = credentials.credentials
    payload = decode_token(token)
    if not payload:
        raise HTTPException(status_code=401, detail="Invalid or expired token")
    return await get_current_user(db, payload["sub"])


@router.get("/paths")
async def get_learning_paths(current_user=Depends(get_current_user_dep)):
    return LEARNING_PATHS


@router.get("/quiz")
async def get_quiz(category: str = "all", current_user=Depends(get_current_user_dep)):
    if category == "all":
        return QUIZ_QUESTIONS
    return [q for q in QUIZ_QUESTIONS if q["category"] == category]


@router.post("/quiz/submit")
async def submit_quiz(data: dict, current_user=Depends(get_current_user_dep)):
    answers = data.get("answers", [])
    quiz_id = data.get("quiz_id", "")
    correct = 0
    total = len(QUIZ_QUESTIONS)
    for i, answer in enumerate(answers):
        if i < total and answer == QUIZ_QUESTIONS[i]["correct_answer"]:
            correct += 1
    return {"score": correct, "total": total, "percentage": round((correct / total) * 100) if total > 0 else 0}
