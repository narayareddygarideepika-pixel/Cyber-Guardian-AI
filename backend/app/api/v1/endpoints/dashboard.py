from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, desc, and_, cast, Date
from app.core.database import get_db
from app.core.security import decode_token
from app.models.security_scan import SecurityScan
from app.models.security_score import SecurityScore
from app.services.auth_service import get_current_user
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from datetime import datetime, timedelta, date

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


@router.get("/stats")
async def get_stats(
    current_user=Depends(get_current_user_dep),
    db: AsyncSession = Depends(get_db),
):
    uid = current_user.id

    # ── Single batch query for all scan counts ─────────────────────────────
    counts_result = await db.execute(
        select(
            func.count(SecurityScan.id).label("total"),
            func.count(SecurityScan.id).filter(
                and_(SecurityScan.scan_type == "fraud_detection", SecurityScan.is_threat == True)
            ).label("fraud"),
            func.count(SecurityScan.id).filter(
                and_(SecurityScan.scan_type == "phishing_scan", SecurityScan.is_threat == True)
            ).label("phishing"),
            func.count(SecurityScan.id).filter(
                SecurityScan.scan_type == "file_scan"
            ).label("files"),
        ).where(SecurityScan.user_id == uid)
    )
    counts = counts_result.one()

    # ── Security score ──────────────────────────────────────────────────────
    score_result = await db.execute(
        select(SecurityScore).where(SecurityScore.user_id == uid)
    )
    score = score_result.scalar_one_or_none()

    score_data = {
        "total": score.total if score else 50,
        "password_security": score.password_security if score else 10,
        "fraud_awareness": score.fraud_awareness if score else 10,
        "phishing_protection": score.phishing_protection if score else 10,
        "resume_privacy": score.resume_privacy if score else 7.5,
        "file_security": score.file_security if score else 7.5,
        "user_activity": score.user_activity if score else 5,
        "level": _get_level(score.total if score else 50),
        "last_updated": score.updated_at.isoformat() if score else datetime.utcnow().isoformat(),
    }

    # ── Activity trend — ONE query using GROUP BY date ──────────────────────
    # No more N+1 loop!  One query returns all 7 days at once.
    seven_days_ago = datetime.utcnow() - timedelta(days=6)
    trend_result = await db.execute(
        select(
            cast(SecurityScan.created_at, Date).label("scan_date"),
            func.count(SecurityScan.id).label("count"),
        )
        .where(
            and_(
                SecurityScan.user_id == uid,
                SecurityScan.created_at >= seven_days_ago,
            )
        )
        .group_by("scan_date")
        .order_by("scan_date")
    )
    db_trend = {row.scan_date: row.count for row in trend_result}

    day_names = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
    activity_trend = []
    for i in range(7):
        day = (datetime.utcnow() - timedelta(days=6 - i)).date()
        activity_trend.append({
            "date": day_names[day.weekday()],
            "scans": db_trend.get(day, 0),
        })

    return {
        "total_scans": counts.total,
        "fraud_detected": counts.fraud,
        "phishing_blocked": counts.phishing,
        "files_scanned": counts.files,
        "security_score": score_data,
        "recent_threats": _get_mock_threats(),
        "activity_trend": activity_trend,
    }


@router.get("/security-score")
async def get_security_score(
    current_user=Depends(get_current_user_dep),
    db: AsyncSession = Depends(get_db),
):
    score_result = await db.execute(
        select(SecurityScore).where(SecurityScore.user_id == current_user.id)
    )
    score = score_result.scalar_one_or_none()
    if not score:
        return {"total": 50, "level": "Moderate"}
    return {
        "total": score.total,
        "password_security": score.password_security,
        "fraud_awareness": score.fraud_awareness,
        "phishing_protection": score.phishing_protection,
        "resume_privacy": score.resume_privacy,
        "file_security": score.file_security,
        "user_activity": score.user_activity,
        "level": _get_level(score.total),
        "last_updated": score.updated_at.isoformat(),
    }


@router.get("/recent-activity")
async def get_recent_activity(
    current_user=Depends(get_current_user_dep),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(SecurityScan)
        .where(SecurityScan.user_id == current_user.id)
        .order_by(desc(SecurityScan.created_at))
        .limit(10)
    )
    scans = result.scalars().all()
    return [
        {
            "id": str(s.id),
            "type": s.scan_type,
            "risk_level": s.risk_level,
            "is_threat": s.is_threat,
            "created_at": s.created_at.isoformat(),
        }
        for s in scans
    ]


def _get_level(score: float) -> str:
    if score >= 90: return "Excellent"
    if score >= 70: return "Good"
    if score >= 50: return "Moderate"
    return "High Risk"


def _get_mock_threats():
    now = datetime.utcnow()
    return [
        {"id": "1", "title": "Phishing Campaign Targeting Banking Users", "description": "Sophisticated phishing emails mimicking major banks detected.", "category": "phishing", "severity": "high", "source": "ThreatFeed", "published_at": (now - timedelta(hours=1)).isoformat(), "tags": ["phishing", "banking"]},
        {"id": "2", "title": "Ransomware Variant via PDF Attachments", "description": "New ransomware distributed through malicious PDFs.", "category": "ransomware", "severity": "critical", "source": "CyberAlert", "published_at": (now - timedelta(hours=2)).isoformat(), "tags": ["ransomware", "pdf"]},
        {"id": "3", "title": "WhatsApp Gift Card Scam", "description": "Scammers impersonating executives requesting gift cards.", "category": "scam", "severity": "medium", "source": "ScamWatch", "published_at": (now - timedelta(hours=4)).isoformat(), "tags": ["scam", "social-engineering"]},
        {"id": "4", "title": "Data Breach Exposes 50M Records", "description": "Popular social platform suffered a significant breach.", "category": "breach", "severity": "critical", "source": "DataBreachReport", "published_at": (now - timedelta(days=1)).isoformat(), "tags": ["breach", "data-leak"]},
    ]


# ── Optional Redis caching helper ──────────────────────────────────────────────
# Uncomment when Redis is available in your environment.
# import json
# from redis.asyncio import Redis
# 
# async def get_cached_stats(redis: Redis, user_id: str):
#     cached = await redis.get(f"dashboard:stats:{user_id}")
#     if cached:
#         return json.loads(cached)
#     return None
#
# async def cache_stats(redis: Redis, user_id: str, data: dict, ttl: int = 60):
#     await redis.setex(f"dashboard:stats:{user_id}", ttl, json.dumps(data))
