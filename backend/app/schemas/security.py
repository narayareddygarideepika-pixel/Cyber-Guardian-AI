from pydantic import BaseModel
from typing import List, Optional
import uuid
from datetime import datetime


class FraudDetectRequest(BaseModel):
    message: str
    message_type: str = "sms"


class FraudDetectResponse(BaseModel):
    id: str
    message: str
    risk_score: float
    risk_level: str
    is_fraud: bool
    fraud_indicators: List[str]
    explanation: str
    recommendations: List[str]
    created_at: str


class PhishingScanRequest(BaseModel):
    url: str


class PhishingChecks(BaseModel):
    https_valid: bool
    domain_reputation: str
    suspicious_patterns: List[str]
    redirect_chain: List[str]


class PhishingScanResponse(BaseModel):
    id: str
    url: str
    is_phishing: bool
    risk_score: float
    risk_level: str
    checks: PhishingChecks
    explanation: str
    recommendations: List[str]
    created_at: str


class PasswordAnalyzeRequest(BaseModel):
    password: str


class PasswordAnalyzeResponse(BaseModel):
    strength: str
    score: int
    entropy: float
    crack_time: str
    issues: List[str]
    suggestions: List[str]
    has_uppercase: bool
    has_lowercase: bool
    has_numbers: bool
    has_special: bool
    length: int
    is_common: bool


class DetectedItems(BaseModel):
    phones: List[str]
    emails: List[str]
    addresses: List[str]
    government_ids: List[str]
    sensitive_info: List[str]


class ResumeScanResponse(BaseModel):
    id: str
    filename: str
    privacy_score: int
    risk_level: str
    detected_items: DetectedItems
    recommendations: List[str]
    created_at: str


class FileScanResponse(BaseModel):
    id: str
    filename: str
    file_type: str
    risk_score: int
    risk_level: str
    suspicious_links: List[str]
    sensitive_info: List[str]
    security_risks: List[str]
    recommendations: List[str]
    created_at: str


class SecurityScoreResponse(BaseModel):
    total: float
    password_security: float
    fraud_awareness: float
    phishing_protection: float
    resume_privacy: float
    file_security: float
    user_activity: float
    level: str
    last_updated: str
