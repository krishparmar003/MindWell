from typing import Optional
from datetime import datetime, timedelta
from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from pydantic import BaseModel

from app.core.database import get_db
from app.models.conversation_log import ConversationLog
from app.models.user_profile import UserProfile
from app.api.deps import get_current_user

router = APIRouter(prefix="/insights", tags=["insights"])


class DailyMood(BaseModel):
    date: str
    avg_sentiment: Optional[float]
    message_count: int


class InsightsResponse(BaseModel):
    weekly_moods: list[DailyMood]
    top_triggers: list[str]
    sentiment_trajectory: str  # "improving" | "stable" | "declining"
    streak_days: int
    total_conversations: int


@router.get("", response_model=InsightsResponse)
async def get_insights(
    user: UserProfile = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    user_id = user.user_id   # from the login token, never from the URL
    today = datetime.utcnow().date()
    seven_days_ago = today - timedelta(days=6)

    # Fetch last 7 days of logs
    result = await db.execute(
        select(ConversationLog)
        .where(
            ConversationLog.user_id == user_id,
            ConversationLog.timestamp >= datetime.combine(seven_days_ago, datetime.min.time()),
        )
        .order_by(ConversationLog.timestamp.asc())
    )
    logs = result.scalars().all()

    # Build daily mood map
    daily_map: dict[str, list[float]] = {}
    for log in logs:
        day_str = log.timestamp.date().isoformat()
        if log.sentiment_score is not None:
            daily_map.setdefault(day_str, []).append(log.sentiment_score)

    # Count messages per day (including those without sentiment)
    daily_count: dict[str, int] = {}
    for log in logs:
        day_str = log.timestamp.date().isoformat()
        daily_count[day_str] = daily_count.get(day_str, 0) + 1

    # Build 7-day array (backfill missing days with null)
    weekly_moods: list[DailyMood] = []
    for i in range(7):
        day = (seven_days_ago + timedelta(days=i)).isoformat()
        scores = daily_map.get(day, [])
        avg = round(sum(scores) / len(scores), 3) if scores else None
        count = daily_count.get(day, 0)
        weekly_moods.append(DailyMood(date=day, avg_sentiment=avg, message_count=count))

    # Top triggers from analysis_data
    trigger_counts: dict[str, int] = {}
    for log in logs:
        if log.analysis_data and isinstance(log.analysis_data.get("triggers"), list):
            for t in log.analysis_data["triggers"]:
                trigger_counts[t] = trigger_counts.get(t, 0) + 1
    top_triggers = sorted(trigger_counts, key=lambda t: trigger_counts.get(t, 0), reverse=True)[:5]

    # Sentiment trajectory: compare first half vs second half of the week
    all_scores = [m.avg_sentiment for m in weekly_moods if m.avg_sentiment is not None]
    trajectory = "stable"
    if len(all_scores) >= 4:
        first_half = all_scores[: len(all_scores) // 2]
        second_half = all_scores[len(all_scores) // 2 :]
        first_avg = sum(first_half) / len(first_half)
        second_avg = sum(second_half) / len(second_half)
        diff = second_avg - first_avg
        if diff > 0.1:
            trajectory = "improving"
        elif diff < -0.1:
            trajectory = "declining"

    # Streak: consecutive days with ≥1 message counting back from today
    streak = 0
    for i in range(7):
        day = (today - timedelta(days=i)).isoformat()
        if daily_count.get(day, 0) > 0:
            streak += 1
        else:
            break

    total_conversations = len(logs)

    return InsightsResponse(
        weekly_moods=weekly_moods,
        top_triggers=top_triggers,
        sentiment_trajectory=trajectory,
        streak_days=streak,
        total_conversations=total_conversations,
    )
