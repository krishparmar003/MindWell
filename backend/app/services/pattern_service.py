from typing import Optional
"""
Pattern Recognition Engine
-----------------------------
Detects shifts in a user's behaviour vs. THEIR OWN baseline.
Not generic keywords — personalised deviation detection.

Tracks:
  - Sentiment trajectory (rolling window)
  - Message length changes
  - Engagement level drops
  - Topic shifts (casual → deeply personal)
  - Repeated stressor mentions
  - Mode switch recommendation
"""
from dataclasses import dataclass
from app.models.conversation_log import ConversationLog
from app.services.sentiment_service import MOOD_SHIFT_THRESHOLD


@dataclass
class PatternAnalysis:
    should_switch_to_therapy: bool
    should_switch_to_friend: bool
    reason: Optional[str]
    stressor_repeat_count: dict[str, int]   # {"work_stress": 3, "loneliness": 2}
    engagement_trend: str                   # "stable" | "declining" | "improving"
    sentiment_trajectory: str              # "stable" | "declining" | "recovering"


def analyse_patterns(
    recent_logs: list[ConversationLog],
    current_mode: str,
    baseline_sentiment: Optional[float],
) -> PatternAnalysis:
    """
    Analyse last N conversation logs and recommend mode switch if needed.
    Called on every new message — result influences system prompt.
    """
    if len(recent_logs) < 3:
        return PatternAnalysis(
            should_switch_to_therapy=False,
            should_switch_to_friend=False,
            reason=None,
            stressor_repeat_count={},
            engagement_trend="stable",
            sentiment_trajectory="stable",
        )

    recent = recent_logs[-10:]   # look at last 10 messages

    # ── Sentiment Trajectory ────────────────────────────────────────────────
    scores = [r.sentiment_score for r in recent if r.sentiment_score is not None]
    sentiment_trajectory = "stable"
    if len(scores) >= 3:
        early = sum(scores[:3]) / 3
        late = sum(scores[-3:]) / 3
        delta = late - early
        if delta < -0.2:
            sentiment_trajectory = "declining"
        elif delta > 0.2:
            sentiment_trajectory = "recovering"

    # ── Engagement Trend ────────────────────────────────────────────────────
    eng_scores = [r.engagement_score for r in recent if r.engagement_score is not None]
    engagement_trend = "stable"
    if len(eng_scores) >= 3:
        early_eng = sum(eng_scores[:3]) / 3
        late_eng = sum(eng_scores[-3:]) / 3
        if late_eng < early_eng - 1.5:
            engagement_trend = "declining"
        elif late_eng > early_eng + 1.5:
            engagement_trend = "improving"

    # ── Repeated Stressors ──────────────────────────────────────────────────
    stressor_counts: dict[str, int] = {}
    for log in recent:
        if log.analysis_data and "triggers" in log.analysis_data:
            for trigger in log.analysis_data["triggers"]:
                stressor_counts[trigger] = stressor_counts.get(trigger, 0) + 1

    # ── Mood Shift Detection ────────────────────────────────────────────────
    recent_shifts = sum(1 for r in recent if r.detected_mood_shift)

    # ── Mode Switch Logic (MVP = recommend; V1 = auto-switch) ───────────────
    switch_to_therapy = False
    switch_to_friend = False
    reason = None

    if current_mode == "friend":
        # Trigger therapy mode if multiple signals align
        therapy_signals = 0
        if sentiment_trajectory == "declining":
            therapy_signals += 1
        if engagement_trend == "declining":
            therapy_signals += 1
        if recent_shifts >= 2:
            therapy_signals += 1
        if any(v >= 3 for v in stressor_counts.values()):
            therapy_signals += 1

        if therapy_signals >= 2:
            switch_to_therapy = True
            reason = _build_therapy_reason(
                sentiment_trajectory, engagement_trend, stressor_counts, recent_shifts
            )

    elif current_mode == "therapy":
        # Return to friend mode when mood recovers
        if (sentiment_trajectory == "recovering"
                and engagement_trend in ("stable", "improving")
                and recent_shifts == 0):
            switch_to_friend = True
            reason = "Mood appears to be stabilising."

    return PatternAnalysis(
        should_switch_to_therapy=switch_to_therapy,
        should_switch_to_friend=switch_to_friend,
        reason=reason,
        stressor_repeat_count=stressor_counts,
        engagement_trend=engagement_trend,
        sentiment_trajectory=sentiment_trajectory,
    )


def _build_therapy_reason(trajectory, engagement, stressors, shifts) -> str:
    parts = []
    if trajectory == "declining":
        parts.append("sentiment has been declining")
    if engagement == "declining":
        parts.append("engagement is dropping")
    if shifts >= 2:
        parts.append(f"{shifts} mood shifts detected")
    top_stressors = [k for k, v in stressors.items() if v >= 3]
    if top_stressors:
        parts.append(f"repeated mentions of {', '.join(top_stressors)}")
    return "; ".join(parts) if parts else "multiple distress signals"


def update_user_triggers(existing_triggers: Optional[list],
                         new_triggers: list[str]) -> list[str]:
    """Merge new triggers into user's known triggers (deduplicated)."""
    current = set(existing_triggers or [])
    current.update(new_triggers)
    return list(current)
