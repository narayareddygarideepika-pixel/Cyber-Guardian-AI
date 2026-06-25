import pytest
from fastapi.testclient import TestClient
from unittest.mock import AsyncMock, patch, MagicMock
import sys
import os

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


def get_test_client():
    """Lazy import to avoid DB connection at import time"""
    from app.main import app
    return TestClient(app)


def test_root():
    client = get_test_client()
    response = client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert "name" in data
    assert "Cyber Guardian" in data["name"]


def test_health():
    client = get_test_client()
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "healthy"


def test_docs():
    client = get_test_client()
    response = client.get("/docs")
    assert response.status_code == 200
