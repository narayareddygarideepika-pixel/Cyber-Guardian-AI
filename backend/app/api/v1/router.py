from fastapi import APIRouter
from app.api.v1.endpoints import auth, security, ai, dashboard, threats, learning

api_router = APIRouter()

api_router.include_router(auth.router, prefix="/auth", tags=["Authentication"])
api_router.include_router(security.router, prefix="/security", tags=["Security Analysis"])
api_router.include_router(ai.router, prefix="/ai", tags=["AI Services"])
api_router.include_router(dashboard.router, prefix="/dashboard", tags=["Dashboard"])
api_router.include_router(threats.router, prefix="/threats", tags=["Threat Intelligence"])
api_router.include_router(learning.router, prefix="/learning", tags=["Learning Hub"])
