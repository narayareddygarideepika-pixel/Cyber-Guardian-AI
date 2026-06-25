from pydantic import BaseModel
from typing import Optional, List


class ChatRequest(BaseModel):
    message: str
    conversation_id: Optional[str] = None


class ChatResponse(BaseModel):
    message: str
    conversation_id: str


class RoadmapRequest(BaseModel):
    career_path: str


class RoadmapItem(BaseModel):
    id: str
    title: str
    description: str
    duration: str
    level: str
    resources: List[str]
    certifications: List[str]


class RoadmapPhase(BaseModel):
    phase: int
    title: str
    items: List[RoadmapItem]


class RoadmapResponse(BaseModel):
    career_path: str
    total_duration: str
    phases: List[RoadmapPhase]
