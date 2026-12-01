"""
/api/v1/chat  — core conversational AI endpoint

Flow per message:
  1. Emergency check (hard stop if triggered)
  2. Sentiment analysis
  3. Baseline update (if enough data)
  4. Pattern analysis → mode switch recommendation
  5. Build dynamic system prompt
  6. Call LLM (Groq)
  7. Persist conversation log
  8. Return response + metadata
"""
import logging
import time
import uuid
from typing import Optional
from datetime import datetime
from fastapi import APIRouter, HTTPException, Depends, status
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func

from app.models.user_profile import UserProfile
from app.models.conversation_log import ConversationLog
from app.services.emergency_service import check_emergency, get_emergency_response
from app.services.sentiment_service import (
    analyse_message, calculate_baseline, should_recalculate_baseline,
    BASELINE_MIN_CONVERSATIONS,
)
from app.services.pattern_service import analyse_patterns, update_user_triggers
from app.services.llm_service import get_companion_response
from app.core.config import settings
from app.core.database import get_db
from app.api.deps import get_current_user

logger = logging.getLogger("mindwell.chat")
router = APIRouter(prefix="/chat", tags=["chat"])


# ── Schemas ───────────────────────────────────────────────────────────────────

class ChatRequest(BaseModel):
    # NOTE: no user_id here on purpose. The user is identified by the login token, not by the client.
    message: str
    mode: str = "friend"            # "friend" | "therapy"
    response_time_s: Optional[float] = None   # seconds since last message
    voice: bool = False             # True → use LLM_VOICE_MODEL


class ChatResponse(BaseModel):
    conversation_id: str
    response: str
    active_mode: str
    sentiment_score: Optional[float]
    mood_shift_detected: bool
    emergency_detected: bool
    switch_recommendation: Optional[str]   # None | "switch_to_therapy" | "switch_to_friend"
    switch_reason: Optional[str]


class ModeUpdateRequest(BaseModel):
    mode: str   # "friend" | "therapy"


class HistoryResponse(BaseModel):
    conversation_id: str
    user_message: str
    ai_response: Optional[str]
    timestamp: str
    active_mode: str
    sentiment_score: Optional[float]
    mood_shift_detected: bool


# ── Helpers ───────────────────────────────────────────────────────────────────

async def _get_recent_logs(user_id: str, db: AsyncSession, limit: int = 20) -> list[ConversationLog]:
    result = await db.execute(
        select(ConversationLog)
        .where(ConversationLog.user_id == user_id)
        .order_by(ConversationLog.timestamp.desc())
        .limit(limit)
    )
    return list(reversed(result.scalars().all()))


async def _recalculate_baseline(user: UserProfile, db: AsyncSession) -> Optional[float]:
    result = await db.execute(
        select(ConversationLog.sentiment_score)
        .where(
            ConversationLog.user_id == user.user_id,
            ConversationLog.sentiment_score.isnot(None),
        )
        .order_by(ConversationLog.timestamp.asc())
        .limit(BASELINE_MIN_CONVERSATIONS)
    )
    scores = [row[0] for row in result.fetchall()]
    if len(scores) >= BASELINE_MIN_CONVERSATIONS:
        return calculate_baseline(scores)
    return None


# ── Routes ────────────────────────────────────────────────────────────────────

@router.post("/message", response_model=ChatResponse)
async def send_message(
    payload: ChatRequest,
    user: UserProfile = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """
    Core chat endpoint. Single entry point for all user messages.
    The caller's identity comes from the login token (get_current_user).
    """
    start = time.time()

    # 1. Emergency check — hard stop, no LLM call
    if check_emergency(payload.message):
        log = ConversationLog(
            conversation_id=str(uuid.uuid4()),
            user_id=user.user_id,
            user_message=payload.message,
            ai_response=get_emergency_response(),
            timestamp=datetime.utcnow(),
            sentiment_score=-1.0,
            detected_mood_shift=True,
            emergency_detected=True,
            active_mode=payload.mode,
            message_length=len(payload.message.split()),
        )
        db.add(log)
        await db.commit()
        return ChatResponse(
            conversation_id=log.conversation_id,
            response=get_emergency_response(),
            active_mode=payload.mode,
            sentiment_score=-1.0,
            mood_shift_detected=True,
            emergency_detected=True,
            switch_recommendation=None,
            switch_reason=None,
        )

    # 2. Load recent history (user already loaded + verified from the token)
    recent_logs = await _get_recent_logs(user.user_id, db)

    # Update mode on user profile
    user.active_mode = payload.mode

    # 3. Sentiment analysis
    sentiment = analyse_message(
        text=payload.message,
        user_baseline=user.baseline_sentiment,
        response_time_s=payload.response_time_s,
    )

    # 4. Baseline recalculation
    if not user.mood_baseline_calculated:
        new_baseline = await _recalculate_baseline(user, db)
        if new_baseline is not None:
            user.baseline_sentiment = new_baseline
            user.mood_baseline_calculated = True
            user.conversations_since_baseline = 0
    elif should_recalculate_baseline(user.conversations_since_baseline or 0):
        new_baseline = await _recalculate_baseline(user, db)
        if new_baseline is not None:
            user.baseline_sentiment = new_baseline
            user.conversations_since_baseline = 0

    # 5. Pattern analysis → mode switch recommendation
    patterns = analyse_patterns(recent_logs, payload.mode, user.baseline_sentiment)
    switch_rec = None
    if patterns.should_switch_to_therapy and payload.mode == "friend":
        switch_rec = "switch_to_therapy"
    elif patterns.should_switch_to_friend and payload.mode == "therapy":
        switch_rec = "switch_to_friend"

    # Update user triggers
    if sentiment.detected_triggers:
        user.known_triggers = update_user_triggers(
            user.known_triggers, sentiment.detected_triggers
        )

    # 6. Call LLM
    try:
        ai_response = await get_companion_response(
            user=user,
            user_message=payload.message,
            recent_history=recent_logs,
            sentiment_change=sentiment.change_from_baseline,
            voice=payload.voice,
        )
    except Exception:
        # Log the real reason (bad key, wrong model name, rate limit...) so it shows in server logs
        logger.exception("LLM call failed")
        # Graceful fallback — never leave user with an error in a mental health app
        ai_response = (
            "I'm here with you. I had a small technical hiccup — "
            "could you tell me a bit more about what you're feeling right now?"
        )

    response_time_ms = int((time.time() - start) * 1000)

    # 7. Persist conversation log
    conv_id = str(uuid.uuid4())
    log = ConversationLog(
        conversation_id=conv_id,
        user_id=user.user_id,
        user_message=payload.message,
        ai_response=ai_response,
        timestamp=datetime.utcnow(),
        response_time_ms=response_time_ms,
        sentiment_score=sentiment.adjusted_score,
        sentiment_change_from_baseline=sentiment.change_from_baseline,
        detected_mood_shift=sentiment.mood_shift_detected,
        emergency_detected=False,
        active_mode=payload.mode,
        engagement_score=sentiment.engagement_score,
        message_length=len(payload.message.split()),
        analysis_data={
            "triggers": sentiment.detected_triggers,
            "raw_score": sentiment.raw_score,
            "engagement": sentiment.engagement_score,
            "patterns": {
                "sentiment_trajectory": patterns.sentiment_trajectory,
                "engagement_trend": patterns.engagement_trend,
            },
        },
    )
    db.add(log)

    # Increment baseline counter
    user.conversations_since_baseline = (user.conversations_since_baseline or 0) + 1
    user.updated_at = datetime.utcnow()
    await db.commit()

    return ChatResponse(
        conversation_id=conv_id,
        response=ai_response,
        active_mode=payload.mode,
        sentiment_score=sentiment.adjusted_score,
        mood_shift_detected=sentiment.mood_shift_detected,
        emergency_detected=False,
        switch_recommendation=switch_rec,
        switch_reason=patterns.reason,
    )


@router.patch("/mode", status_code=status.HTTP_200_OK)
async def update_mode(
    payload: ModeUpdateRequest,
    user: UserProfile = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """User explicitly switches between Friend and Therapy mode."""
    if payload.mode not in ("friend", "therapy"):
        raise HTTPException(status_code=400, detail="mode must be 'friend' or 'therapy'")
    user.active_mode = payload.mode
    user.updated_at = datetime.utcnow()
    await db.commit()
    return {"active_mode": payload.mode}


@router.get("/history", response_model=list[HistoryResponse])
async def get_history(
    limit: int = 50,
    user: UserProfile = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Return the conversation history of the logged-in user only."""
    limit = max(1, min(limit, 200))
    logs = await _get_recent_logs(user.user_id, db, limit=limit)
    return [
        HistoryResponse(
            conversation_id=l.conversation_id,
            user_message=l.user_message,
            ai_response=l.ai_response,
            timestamp=l.timestamp.isoformat(),
            active_mode=l.active_mode,
            sentiment_score=l.sentiment_score,
            mood_shift_detected=l.detected_mood_shift,
        )
        for l in logs
    ]
