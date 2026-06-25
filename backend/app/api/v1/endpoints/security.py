from fastapi import APIRouter, Depends, UploadFile, File, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.core.security import decode_token
from app.models.user import User
from app.schemas.security import (
    FraudDetectRequest, FraudDetectResponse,
    PhishingScanRequest, PhishingScanResponse,
    PasswordAnalyzeRequest, PasswordAnalyzeResponse,
    ResumeScanResponse, FileScanResponse,
)
from app.services.security_service import (
    analyze_fraud, scan_phishing, analyze_password_sync, scan_resume, scan_file
)
from app.services.auth_service import get_current_user
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
import io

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


@router.post("/fraud-detect", response_model=FraudDetectResponse)
async def detect_fraud(
    data: FraudDetectRequest,
    current_user: User = Depends(get_current_user_dep),
    db: AsyncSession = Depends(get_db),
):
    return await analyze_fraud(db, str(current_user.id), data.message, data.message_type)


@router.post("/phishing-scan", response_model=PhishingScanResponse)
async def phishing_scan(
    data: PhishingScanRequest,
    current_user: User = Depends(get_current_user_dep),
    db: AsyncSession = Depends(get_db),
):
    return await scan_phishing(db, str(current_user.id), data.url)


@router.post("/password-analyze", response_model=PasswordAnalyzeResponse)
async def password_analyze(
    data: PasswordAnalyzeRequest,
    current_user: User = Depends(get_current_user_dep),
):
    return analyze_password_sync(data.password)


@router.post("/resume-scan", response_model=ResumeScanResponse)
async def resume_scan(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user_dep),
    db: AsyncSession = Depends(get_db),
):
    if file.content_type not in ["application/pdf", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"]:
        raise HTTPException(status_code=400, detail="Only PDF and DOCX files are supported")

    content_bytes = await file.read()
    content = ""

    try:
        if file.content_type == "application/pdf":
            import PyPDF2
            reader = PyPDF2.PdfReader(io.BytesIO(content_bytes))
            content = " ".join(page.extract_text() or "" for page in reader.pages)
        else:
            import docx
            doc = docx.Document(io.BytesIO(content_bytes))
            content = " ".join(para.text for para in doc.paragraphs)
    except Exception:
        content = content_bytes.decode("utf-8", errors="ignore")

    return await scan_resume(db, str(current_user.id), content, file.filename or "resume")


@router.post("/file-scan", response_model=FileScanResponse)
async def file_scan(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user_dep),
    db: AsyncSession = Depends(get_db),
):
    content_bytes = await file.read()
    content = ""
    file_type = file.content_type or "unknown"

    try:
        if "pdf" in file_type:
            import PyPDF2
            reader = PyPDF2.PdfReader(io.BytesIO(content_bytes))
            content = " ".join(page.extract_text() or "" for page in reader.pages)
        elif "wordprocessing" in file_type:
            import docx
            doc = docx.Document(io.BytesIO(content_bytes))
            content = " ".join(para.text for para in doc.paragraphs)
        else:
            content = content_bytes.decode("utf-8", errors="ignore")
    except Exception:
        content = content_bytes.decode("utf-8", errors="ignore")

    return await scan_file(db, str(current_user.id), content, file.filename or "file", file_type)


@router.get("/history")
async def scan_history(
    type: str = "all",
    page: int = 1,
    current_user: User = Depends(get_current_user_dep),
    db: AsyncSession = Depends(get_db),
):
    from sqlalchemy import select, desc
    from app.models.security_scan import SecurityScan

    query = select(SecurityScan).where(SecurityScan.user_id == current_user.id)
    if type != "all":
        query = query.where(SecurityScan.scan_type == type)
    query = query.order_by(desc(SecurityScan.created_at)).limit(20).offset((page - 1) * 20)

    result = await db.execute(query)
    scans = result.scalars().all()

    return {
        "items": [
            {
                "id": str(s.id),
                "scan_type": s.scan_type,
                "risk_score": s.risk_score,
                "risk_level": s.risk_level,
                "is_threat": s.is_threat,
                "created_at": s.created_at.isoformat(),
            }
            for s in scans
        ],
        "total": len(scans),
        "page": page,
    }
