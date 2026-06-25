import re
import math
import uuid
from datetime import datetime
from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.security_scan import SecurityScan
from app.schemas.security import (
    FraudDetectResponse, PhishingScanResponse, PhishingChecks,
    PasswordAnalyzeResponse, ResumeScanResponse, DetectedItems, FileScanResponse
)
from app.services.ai_service import AIService

ai_service = AIService()

COMMON_PASSWORDS = {
    "password", "123456", "password123", "admin", "letmein", "qwerty",
    "monkey", "1234567890", "abc123", "iloveyou", "welcome", "login",
}

FRAUD_KEYWORDS = [
    "urgent", "immediately", "verify your account", "suspended", "click here",
    "won", "prize", "lottery", "free money", "gift card", "wire transfer",
    "nigerian prince", "inheritance", "otp", "password", "confidential",
    "bank account", "credit card", "social security", "limited time",
    "act now", "congratulations", "selected", "winner", "claim"
]

PHISHING_PATTERNS = [
    r"paypa[l1]", r"amaz[o0]n", r"g[o0][o0]gle", r"micr[o0]s[o0]ft",
    r"[a-z]+-secure[a-z]*\.com", r"[a-z]+-login[a-z]*\.com",
    r"\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}",  # IP addresses
    r"bit\.ly|tinyurl|goo\.gl|t\.co",  # URL shorteners
    r"[a-z]+-verify[a-z]*\.",
]


async def analyze_fraud(db: AsyncSession, user_id: str, message: str, message_type: str) -> FraudDetectResponse:
    indicators = []
    risk_score = 0

    msg_lower = message.lower()

    # Check for fraud keywords
    for keyword in FRAUD_KEYWORDS:
        if keyword in msg_lower:
            indicators.append(f"Contains suspicious phrase: '{keyword}'")
            risk_score += 8

    # Check for urgency
    if any(w in msg_lower for w in ["urgent", "immediately", "24 hours", "limited time", "act now"]):
        indicators.append("Creates false urgency to pressure action")
        risk_score += 15

    # Check for URLs in non-email content
    urls = re.findall(r'https?://[^\s]+', message)
    if urls and message_type in ["sms", "whatsapp"]:
        indicators.append(f"Contains {len(urls)} URL(s) in {message_type} – unusual pattern")
        risk_score += 10

    # Check for shortened URLs
    for url in urls:
        if any(s in url for s in ["bit.ly", "tinyurl", "goo.gl", "t.co"]):
            indicators.append("Uses URL shortener to hide destination")
            risk_score += 20

    # Check for requests for sensitive info
    if any(w in msg_lower for w in ["otp", "password", "pin", "cvv", "account number", "social security"]):
        indicators.append("Requests sensitive personal information")
        risk_score += 25

    # Check for impersonation
    if any(w in msg_lower for w in ["bank", "paypal", "amazon", "google", "microsoft", "apple", "irs", "tax"]):
        indicators.append("Impersonates a trusted organization")
        risk_score += 15

    risk_score = min(100, risk_score)
    is_fraud = risk_score >= 40

    if is_fraud:
        risk_level = "critical" if risk_score >= 80 else "high" if risk_score >= 60 else "medium"
    else:
        risk_level = "low"

    # AI explanation
    try:
        explanation = await ai_service.explain_fraud(message, indicators, risk_score)
    except Exception:
        explanation = _fallback_fraud_explanation(is_fraud, indicators, risk_score)

    recommendations = _get_fraud_recommendations(is_fraud, indicators)

    # Save scan
    scan = SecurityScan(
        user_id=uuid.UUID(user_id),
        scan_type="fraud_detection",
        input_data=message[:500],
        result={"risk_score": risk_score, "is_fraud": is_fraud, "indicators": indicators},
        risk_score=risk_score,
        risk_level=risk_level,
        is_threat=is_fraud,
    )
    db.add(scan)
    await db.commit()

    return FraudDetectResponse(
        id=str(scan.id),
        message=message[:200] + "..." if len(message) > 200 else message,
        risk_score=risk_score,
        risk_level=risk_level,
        is_fraud=is_fraud,
        fraud_indicators=indicators,
        explanation=explanation,
        recommendations=recommendations,
        created_at=datetime.utcnow().isoformat(),
    )


async def scan_phishing(db: AsyncSession, user_id: str, url: str) -> PhishingScanResponse:
    risk_score = 0
    suspicious_patterns = []

    # HTTPS check
    https_valid = url.startswith("https://")
    if not https_valid:
        risk_score += 20

    # Check patterns
    url_lower = url.lower()
    for pattern in PHISHING_PATTERNS:
        if re.search(pattern, url_lower):
            suspicious_patterns.append(f"Suspicious pattern: {pattern}")
            risk_score += 15

    # Check for IP address
    if re.search(r'https?://\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}', url):
        suspicious_patterns.append("Uses raw IP address instead of domain name")
        risk_score += 30

    # Check for excessive subdomains
    try:
        domain_part = url.split("//")[1].split("/")[0]
        if domain_part.count(".") > 3:
            suspicious_patterns.append("Excessive subdomain levels – common in phishing")
            risk_score += 15
    except Exception:
        pass

    # Check for login/verify/secure in URL
    if any(w in url_lower for w in ["login", "verify", "secure", "update", "confirm", "account"]):
        suspicious_patterns.append("URL contains deceptive keywords (login/verify/secure)")
        risk_score += 10

    # Trusted domains
    trusted = ["google.com", "amazon.com", "microsoft.com", "apple.com", "github.com",
               "youtube.com", "facebook.com", "twitter.com", "linkedin.com", "paypal.com"]
    domain_reputation = "unknown"
    for t in trusted:
        if url_lower.endswith(t) or f"/{t}" in url_lower or f"/{t}/" in url_lower:
            if not suspicious_patterns:
                domain_reputation = "clean"
                risk_score = max(0, risk_score - 20)
            break

    risk_score = min(100, risk_score)
    is_phishing = risk_score >= 40

    if is_phishing:
        risk_level = "critical" if risk_score >= 80 else "high" if risk_score >= 60 else "medium"
    else:
        risk_level = "low"

    try:
        explanation = await ai_service.explain_phishing(url, suspicious_patterns, risk_score)
    except Exception:
        explanation = _fallback_phishing_explanation(is_phishing, suspicious_patterns)

    recommendations = _get_phishing_recommendations(is_phishing)

    scan = SecurityScan(
        user_id=uuid.UUID(user_id),
        scan_type="phishing_scan",
        input_data=url,
        result={"risk_score": risk_score, "is_phishing": is_phishing},
        risk_score=risk_score,
        risk_level=risk_level,
        is_threat=is_phishing,
    )
    db.add(scan)
    await db.commit()

    return PhishingScanResponse(
        id=str(scan.id),
        url=url,
        is_phishing=is_phishing,
        risk_score=risk_score,
        risk_level=risk_level,
        checks=PhishingChecks(
            https_valid=https_valid,
            domain_reputation=domain_reputation,
            suspicious_patterns=suspicious_patterns,
            redirect_chain=[],
        ),
        explanation=explanation,
        recommendations=recommendations,
        created_at=datetime.utcnow().isoformat(),
    )


def analyze_password_sync(password: str) -> PasswordAnalyzeResponse:
    length = len(password)
    has_upper = bool(re.search(r'[A-Z]', password))
    has_lower = bool(re.search(r'[a-z]', password))
    has_digit = bool(re.search(r'[0-9]', password))
    has_special = bool(re.search(r'[^A-Za-z0-9]', password))
    is_common = password.lower() in COMMON_PASSWORDS

    # Entropy
    charset = 0
    if has_upper: charset += 26
    if has_lower: charset += 26
    if has_digit: charset += 10
    if has_special: charset += 32
    entropy = length * math.log2(max(charset, 1)) if charset > 0 else 0

    # Score
    score = 0
    if length >= 8: score += 10
    if length >= 12: score += 15
    if length >= 16: score += 10
    if has_upper: score += 10
    if has_lower: score += 10
    if has_digit: score += 10
    if has_special: score += 15
    if not is_common: score += 10
    if entropy > 50: score += 10
    score = min(100, score)

    # Strength
    if score < 20 or is_common: strength = "very_weak"
    elif score < 40: strength = "weak"
    elif score < 60: strength = "moderate"
    elif score < 80: strength = "strong"
    else: strength = "very_strong"

    # Crack time estimate
    if entropy < 28: crack_time = "Less than 1 second"
    elif entropy < 36: crack_time = "A few minutes"
    elif entropy < 60: crack_time = "Several hours"
    elif entropy < 80: crack_time = "Months to years"
    else: crack_time = "Centuries"

    issues = []
    suggestions = []

    if is_common: issues.append("This is a commonly used password and is easily guessable")
    if length < 8: issues.append("Password is too short (minimum 8 characters)")
    if not has_upper: issues.append("Missing uppercase letters")
    if not has_lower: issues.append("Missing lowercase letters")
    if not has_digit: issues.append("Missing numbers")
    if not has_special: issues.append("Missing special characters (!@#$%...)")
    if re.search(r'(.)\1{2,}', password): issues.append("Contains repeated character sequences")
    if re.search(r'(012|123|234|345|456|567|678|789|890|abc|bcd|cde)', password.lower()):
        issues.append("Contains sequential patterns (123, abc)")

    if length < 16: suggestions.append("Use at least 16 characters for stronger security")
    if not has_special: suggestions.append("Add special characters: !@#$%^&*()")
    if not has_upper or not has_lower: suggestions.append("Mix uppercase and lowercase letters")
    suggestions.append("Consider using a passphrase: 4+ random words joined together")
    suggestions.append("Use a password manager to generate and store strong passwords")

    return PasswordAnalyzeResponse(
        strength=strength, score=score, entropy=round(entropy, 1),
        crack_time=crack_time, issues=issues, suggestions=suggestions,
        has_uppercase=has_upper, has_lowercase=has_lower,
        has_numbers=has_digit, has_special=has_special,
        length=length, is_common=is_common,
    )


async def scan_resume(db: AsyncSession, user_id: str, content: str, filename: str) -> ResumeScanResponse:
    # PII detection patterns
    phones = re.findall(r'(?:\+?1[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}', content)
    emails = re.findall(r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b', content)
    addresses = re.findall(r'\d+\s+[A-Za-z\s]+(?:Street|St|Avenue|Ave|Road|Rd|Boulevard|Blvd|Drive|Dr|Court|Ct|Lane|Ln|Way|Place|Pl)\b', content)
    ssn = re.findall(r'\b\d{3}-\d{2}-\d{4}\b', content)
    passport = re.findall(r'\b[A-Z]{1,2}\d{6,9}\b', content)
    gov_ids = ssn + passport

    sensitive_keywords = ["salary", "compensation", "date of birth", "dob", "marital status", "religion", "nationality", "gender", "race"]
    sensitive_info = [kw for kw in sensitive_keywords if kw in content.lower()]

    total_issues = len(phones) + len(emails) + len(addresses) + len(gov_ids) + len(sensitive_info)
    privacy_score = max(0, 100 - (total_issues * 12))

    risk_level = "low" if privacy_score >= 80 else "medium" if privacy_score >= 60 else "high" if privacy_score >= 40 else "critical"

    recommendations = []
    if phones: recommendations.append("Remove or redact phone numbers – use a dedicated job search number instead")
    if emails: recommendations.append("Use a professional email created specifically for job applications")
    if addresses: recommendations.append("Replace full address with just City, State")
    if gov_ids: recommendations.append("Never include SSN, passport number, or government IDs in resumes")
    if sensitive_info: recommendations.append(f"Remove sensitive personal attributes: {', '.join(sensitive_info[:3])}")
    recommendations.append("Review your resume before uploading to job portals")
    recommendations.append("Use privacy-friendly resume formats that limit personal data exposure")

    scan = SecurityScan(
        user_id=uuid.UUID(user_id),
        scan_type="resume_scan",
        input_data=filename,
        result={"privacy_score": privacy_score, "total_issues": total_issues},
        risk_score=100 - privacy_score,
        risk_level=risk_level,
        is_threat=privacy_score < 60,
    )
    db.add(scan)
    await db.commit()

    return ResumeScanResponse(
        id=str(scan.id),
        filename=filename,
        privacy_score=privacy_score,
        risk_level=risk_level,
        detected_items=DetectedItems(
            phones=[p[:20] + "..." if len(p) > 20 else p for p in phones[:5]],
            emails=emails[:5],
            addresses=addresses[:3],
            government_ids=["[REDACTED]" for _ in gov_ids[:3]],
            sensitive_info=sensitive_info[:5],
        ),
        recommendations=recommendations,
        created_at=datetime.utcnow().isoformat(),
    )


async def scan_file(db: AsyncSession, user_id: str, content: str, filename: str, file_type: str) -> FileScanResponse:
    urls = re.findall(r'https?://[^\s<>"{}|\\^`\[\]]+', content)
    suspicious_links = []
    for url in urls[:20]:
        for pattern in PHISHING_PATTERNS:
            if re.search(pattern, url.lower()):
                suspicious_links.append(url)
                break

    sensitive_info = []
    if re.search(r'\b\d{3}-\d{2}-\d{4}\b', content): sensitive_info.append("Social Security Number detected")
    if re.search(r'\b(?:\d{4}[-\s]?){3}\d{4}\b', content): sensitive_info.append("Credit card number pattern detected")
    if re.search(r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b', content): sensitive_info.append("Email addresses found")

    security_risks = []
    if "javascript:" in content.lower(): security_risks.append("JavaScript code embedded in document")
    if "<script" in content.lower(): security_risks.append("Script tags detected in document")
    if re.search(r'eval\s*\(', content): security_risks.append("eval() function call detected")

    risk_score = len(suspicious_links) * 20 + len(sensitive_info) * 15 + len(security_risks) * 25
    risk_score = min(100, risk_score)
    risk_level = "critical" if risk_score >= 80 else "high" if risk_score >= 60 else "medium" if risk_score >= 40 else "low"

    recommendations = []
    if suspicious_links: recommendations.append("Do not click on suspicious links found in this document")
    if sensitive_info: recommendations.append("Remove sensitive personal information before sharing")
    if security_risks: recommendations.append("This file may contain malicious code – scan with antivirus")
    recommendations.append("Always scan files from unknown sources before opening")
    if not suspicious_links and not sensitive_info and not security_risks:
        recommendations.append("File appears safe. Continue to practice caution with all file downloads.")

    scan = SecurityScan(
        user_id=uuid.UUID(user_id),
        scan_type="file_scan",
        input_data=filename,
        result={"risk_score": risk_score, "suspicious_links": len(suspicious_links)},
        risk_score=risk_score,
        risk_level=risk_level,
        is_threat=risk_score >= 40,
    )
    db.add(scan)
    await db.commit()

    return FileScanResponse(
        id=str(scan.id),
        filename=filename,
        file_type=file_type,
        risk_score=risk_score,
        risk_level=risk_level,
        suspicious_links=suspicious_links[:10],
        sensitive_info=sensitive_info,
        security_risks=security_risks,
        recommendations=recommendations,
        created_at=datetime.utcnow().isoformat(),
    )


def _fallback_fraud_explanation(is_fraud: bool, indicators: list, score: float) -> str:
    if is_fraud:
        return (
            f"This message shows significant signs of fraud (risk score: {score:.0f}/100). "
            f"It contains {len(indicators)} suspicious indicators including requests for sensitive "
            "information, urgency tactics, and suspicious links. Do not respond, click any links, "
            "or provide any personal information."
        )
    return "This message appears to be legitimate based on our analysis. No major fraud indicators were detected. However, always stay vigilant and verify unexpected requests through official channels."


def _fallback_phishing_explanation(is_phishing: bool, patterns: list) -> str:
    if is_phishing:
        return f"This URL shows {len(patterns)} phishing indicators. It may be designed to steal your credentials or personal information. Do not visit this URL."
    return "This URL appears safe based on our analysis. No major phishing patterns were detected. Always verify the website address before entering any credentials."


def _get_fraud_recommendations(is_fraud: bool, indicators: list) -> list:
    if is_fraud:
        return [
            "Do not respond to this message or click any links",
            "Never share OTPs, passwords, or financial information via messages",
            "Report the message as spam/fraud to your carrier",
            "If you already shared information, contact your bank immediately",
            "Block the sender and delete the message",
        ]
    return [
        "Always verify unexpected requests through official channels",
        "Never share sensitive information like OTPs or passwords via messages",
        "Be cautious even with messages that appear legitimate",
    ]


def _get_phishing_recommendations(is_phishing: bool) -> list:
    if is_phishing:
        return [
            "Do not visit this URL – it may be a phishing site",
            "If you visited the URL, change your passwords immediately",
            "Enable 2FA on all important accounts",
            "Run a malware scan on your device",
            "Report the URL to Google Safe Browsing or your browser",
        ]
    return [
        "Always verify URLs before entering credentials",
        "Look for HTTPS and a valid SSL certificate",
        "Bookmark important sites instead of clicking links from emails",
    ]
