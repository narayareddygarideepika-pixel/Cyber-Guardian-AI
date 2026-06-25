from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.core.security import decode_token
from app.services.auth_service import get_current_user
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from datetime import datetime, timedelta

router = APIRouter()
security = HTTPBearer()


async def get_current_user_dep(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: AsyncSession = Depends(get_db)
):
    token = credentials.credentials
    payload = decode_token(token)
    if not payload:
        raise HTTPException(status_code=401, detail="Invalid or expired token")
    return await get_current_user(db, payload["sub"])


MOCK_THREATS = [
    {"id": "1", "title": "New Banking Trojan TrickBot Variant Detected", "description": "Security researchers identified a new variant with enhanced evasion capabilities targeting financial institutions.", "category": "malware", "severity": "critical", "source": "SecurityWeek", "published_at": (datetime.utcnow() - timedelta(hours=1)).isoformat(), "tags": ["trojan", "banking"]},
    {"id": "2", "title": "Mass Phishing Campaign Targeting Microsoft 365", "description": "Large-scale phishing targeting Microsoft 365 users with convincing fake login pages.", "category": "phishing", "severity": "high", "source": "ThreatPost", "published_at": (datetime.utcnow() - timedelta(hours=2)).isoformat(), "tags": ["microsoft", "credentials"]},
    {"id": "3", "title": "LockBit 3.0 Ransomware Hits Manufacturing", "description": "LockBit targeting manufacturing companies, demanding $2-10M ransoms.", "category": "ransomware", "severity": "critical", "source": "BleepingComputer", "published_at": (datetime.utcnow() - timedelta(hours=5)).isoformat(), "tags": ["lockbit", "manufacturing"]},
    {"id": "4", "title": "Healthcare Provider Data Breach", "description": "3.2 million patients affected. Medical records, SSNs, insurance info exposed.", "category": "breach", "severity": "critical", "source": "HIPAAJournal", "published_at": (datetime.utcnow() - timedelta(days=1)).isoformat(), "tags": ["healthcare", "pii"]},
    {"id": "5", "title": "Gift Card Scam Targeting Employees", "description": "Scammers impersonating executives requesting gift card purchases. Losses exceed $500K.", "category": "scam", "severity": "medium", "source": "FBI IC3", "published_at": (datetime.utcnow() - timedelta(days=2)).isoformat(), "tags": ["gift-card", "bec"]},
    {"id": "6", "title": "Critical Zero-Day in Windows Print Spooler", "description": "Emergency patch released for critical zero-day allowing SYSTEM privilege escalation.", "category": "vulnerability", "severity": "critical", "source": "Microsoft MSRC", "published_at": (datetime.utcnow() - timedelta(days=3)).isoformat(), "tags": ["windows", "zero-day"]},
]


@router.get("")
async def get_threats(
    page: int = 1,
    category: str = "all",
    current_user=Depends(get_current_user_dep),
):
    threats = MOCK_THREATS
    if category != "all":
        threats = [t for t in threats if t["category"] == category]

    return {
        "items": threats,
        "total": len(threats),
        "page": page,
    }
