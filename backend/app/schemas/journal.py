from typing import Optional
from pydantic import BaseModel
from datetime import datetime


class JournalEntryCreate(BaseModel):
    content: str


class JournalEntryResponse(BaseModel):
    id: str
    content: str
    mood_label: Optional[str]
    mood_confidence: Optional[float]
    mood_scores: Optional[dict]
    created_at: datetime

    model_config = {"from_attributes": True}


class MoodPrediction(BaseModel):
    label: str
    confidence: float
    all_scores: dict[str, float]
