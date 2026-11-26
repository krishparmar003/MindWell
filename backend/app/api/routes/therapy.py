from typing import Optional
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

router = APIRouter(prefix="/therapy", tags=["therapy"])


class TherapyRequest(BaseModel):
    mood: str
    context: Optional[str] = None


class TherapyResponse(BaseModel):
    technique: str
    description: str
    exercises: list[str]
    resources: list[str]


TECHNIQUES = {
    "anxious": {
        "technique": "Cognitive Behavioural Therapy (CBT)",
        "description": "Challenge and reframe anxious thought patterns.",
        "exercises": ["Box breathing", "Thought record", "Progressive muscle relaxation"],
        "resources": ["anxiety.org", "calm.com"],
    },
    "depressed": {
        "technique": "Behavioural Activation",
        "description": "Gradually reintroduce rewarding activities to improve mood.",
        "exercises": ["Activity scheduling", "Gratitude journaling", "Gentle walk"],
        "resources": ["mind.org.uk", "headspace.com"],
    },
    "neutral": {
        "technique": "Mindfulness",
        "description": "Anchor attention to the present moment.",
        "exercises": ["5-minute body scan", "Mindful breathing", "Sensory grounding"],
        "resources": ["headspace.com", "insighttimer.com"],
    },
    "calm": {
        "technique": "Positive Psychology",
        "description": "Build on existing strengths and positive emotions.",
        "exercises": ["Strengths journaling", "Acts of kindness", "Flow activities"],
        "resources": ["positivepsychology.com"],
    },
    "happy": {
        "technique": "Savoring",
        "description": "Extend and amplify positive experiences.",
        "exercises": ["Gratitude letter", "Memory journaling", "Share joy with others"],
        "resources": ["positivepsychology.com"],
    },
}


@router.post("/recommend", response_model=TherapyResponse)
async def recommend(payload: TherapyRequest):
    technique = TECHNIQUES.get(payload.mood.lower())
    if not technique:
        raise HTTPException(status_code=400, detail=f"Unknown mood: {payload.mood}")
    return TherapyResponse(**technique)


@router.get("/techniques", response_model=list[str])
async def list_techniques():
    return list(TECHNIQUES.keys())
