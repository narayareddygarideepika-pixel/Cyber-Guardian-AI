from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.core.security import decode_token
from app.schemas.ai import ChatRequest, ChatResponse, RoadmapRequest, RoadmapResponse
from app.services.ai_service import AIService
from app.services.auth_service import get_current_user
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

router = APIRouter()
security = HTTPBearer()
ai_service = AIService()


async def get_current_user_dep(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: AsyncSession = Depends(get_db)
):
    token = credentials.credentials
    payload = decode_token(token)
    if not payload:
        raise HTTPException(status_code=401, detail="Invalid or expired token")
    return await get_current_user(db, payload["sub"])


@router.post("/chat", response_model=ChatResponse)
async def chat(
    data: ChatRequest,
    current_user=Depends(get_current_user_dep),
):
    result = await ai_service.chat(data.message, data.conversation_id)
    return ChatResponse(**result)


@router.post("/roadmap")
async def generate_roadmap(
    data: RoadmapRequest,
    current_user=Depends(get_current_user_dep),
):
    return await ai_service.generate_roadmap(data.career_path)


@router.get("/recommendations")
async def get_recommendations(current_user=Depends(get_current_user_dep)):
    return {
        "recommendations": [
            {"text": "Enable Two-Factor Authentication on all critical accounts", "priority": "high", "category": "account_security"},
            {"text": "Update passwords that are older than 90 days", "priority": "medium", "category": "password"},
            {"text": "Scan your resume for PII before uploading to job portals", "priority": "medium", "category": "privacy"},
            {"text": "Complete the Phishing Awareness learning module", "priority": "low", "category": "education"},
            {"text": "Review recent login activity and revoke unknown sessions", "priority": "low", "category": "monitoring"},
        ]
    }
