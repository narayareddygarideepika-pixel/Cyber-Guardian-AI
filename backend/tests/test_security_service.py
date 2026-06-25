import pytest
import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.services.security_service import analyze_password_sync


def test_weak_password():
    result = analyze_password_sync("password")
    assert result.strength in ("very_weak", "weak")
    assert result.is_common is True
    assert result.score < 40


def test_strong_password():
    result = analyze_password_sync("Tr0ub4dor&3XkY9!")
    assert result.strength in ("strong", "very_strong")
    assert result.has_uppercase is True
    assert result.has_lowercase is True
    assert result.has_numbers is True
    assert result.has_special is True
    assert result.score >= 70


def test_short_password():
    result = analyze_password_sync("Ab1!")
    assert result.length == 4
    assert result.strength == "very_weak"


def test_password_entropy():
    result = analyze_password_sync("MyStr0ng!Pass#2024")
    assert result.entropy > 30


def test_common_password_detection():
    result = analyze_password_sync("123456")
    assert result.is_common is True
    assert "commonly used" in result.issues[0].lower() or result.strength == "very_weak"
