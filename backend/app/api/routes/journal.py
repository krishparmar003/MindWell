from fastapi import APIRouter, HTTPException, status
from app.schemas.journal import JournalEntryCreate, JournalEntryResponse, MoodPrediction

router = APIRouter(prefix="/journal", tags=["journal"])


@router.post("/", response_model=JournalEntryResponse, status_code=status.HTTP_201_CREATED)
async def create_entry(payload: JournalEntryCreate):
    """Create a journal entry and run mood inference."""
    # TODO: get current user, run ML inference, save to DB
    raise HTTPException(status_code=501, detail="Not implemented yet")


@router.get("/", response_model=list[JournalEntryResponse])
async def list_entries():
    """Return all journal entries for the authenticated user."""
    raise HTTPException(status_code=501, detail="Not implemented yet")


@router.get("/{entry_id}", response_model=JournalEntryResponse)
async def get_entry(entry_id: str):
    raise HTTPException(status_code=501, detail="Not implemented yet")


@router.post("/predict-mood", response_model=MoodPrediction)
async def predict_mood(payload: JournalEntryCreate):
    """Run mood prediction without saving — useful for real-time feedback."""
    # TODO: call ML inference service
    raise HTTPException(status_code=501, detail="Not implemented yet")
