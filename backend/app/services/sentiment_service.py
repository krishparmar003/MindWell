from typing import Optional
"""
Sentiment Analysis Pipeline (MVP)
----------------------------------
Step 1: Text cleaning — preserve emotional markers
Step 2: Sentiment scoring — TextBlob (offline, zero-dependency install)
Step 3: Baseline calculation — rolling average of first 5-10 conversations
Step 4: Deviation detection — flag if delta > 0.3 from baseline
Step 5: Engagement scoring — message length, punctuation, urgency cues
Step 6: Trigger detection — context-aware keyword extraction

HuggingFace DistilBERT can replace TextBlob in V1 for higher accuracy.
"""
import re
import math
from dataclasses import dataclass
from textblob import TextBlob


# ── Constants ──────────────────────────────────────────────────────────────────

MOOD_SHIFT_THRESHOLD = 0.3       # flag if sentiment drops/rises more than this
BASELINE_MIN_CONVERSATIONS = 5   # don't calculate baseline until we have this many
BASELINE_MAX_CONVERSATIONS = 10  # re-calculate baseline up to this many

# Emotional intensifiers/negators that TextBlob misses
DISTRESS_BOOSTERS = {
    "can't", "cannot", "never", "no one", "nobody", "alone", "empty",
    "pointless", "worthless", "hopeless", "exhausted", "trapped",
    "hate myself", "hate my life", "nothing matters", "give up",
}

POSITIVE_BOOSTERS = {
    "grateful", "thankful", "happy", "excited", "proud", "hopeful",
    "better", "improving", "good day", "loved", "supported", "calm",
}

# Indian-English work-stress triggers
WORK_STRESS_KEYWORDS = {
    "deadline", "manager", "boss", "office", "appraisal", "promotion",
    "salary", "layoff", "job", "project", "meeting", "target", "kpi",
    "work from home", "wfh", "overworked", "no break", "long hours",
}

LONELINESS_KEYWORDS = {
    "lonely", "alone", "no friends", "nobody", "isolated", "left out",
    "no one talks", "miss", "missing", "far from family", "single",
}


# ── Data classes ───────────────────────────────────────────────────────────────

@dataclass
class SentimentResult:
    raw_score: float            # TextBlob polarity: -1.0 to 1.0
    adjusted_score: float       # after distress/positive boosters
    engagement_score: int       # 1-10 based on message length + urgency
    detected_triggers: list[str]
    change_from_baseline: Optional[float]
    mood_shift_detected: bool


# ── Pipeline steps ─────────────────────────────────────────────────────────────

def clean_text(text: str) -> str:
    """Remove noise but preserve emotional punctuation (!!!, ???, ...)."""
    text = text.strip()
    text = re.sub(r"http\S+|www\S+", "", text)          # strip URLs
    text = re.sub(r"@\w+", "", text)                     # strip @mentions
    # preserve ellipsis, exclamation, question marks — they carry emotion
    text = re.sub(r"[^\w\s'.,!?…\-]", " ", text)
    text = re.sub(r"\s+", " ", text)
    return text.lower()


def score_sentiment(text: str) -> float:
    """Return polarity in [-1, 1]. TextBlob as MVP; swap for DistilBERT in V1."""
    blob = TextBlob(text)
    score = blob.sentiment.polarity   # type: ignore[attr-defined]

    lower = text.lower()

    # Boost downward for distress markers
    for marker in DISTRESS_BOOSTERS:
        if marker in lower:
            score -= 0.15

    # Boost upward for positive markers
    for marker in POSITIVE_BOOSTERS:
        if marker in lower:
            score += 0.10

    return max(-1.0, min(1.0, score))


def compute_engagement_score(text: str, response_time_s: Optional[float] = None) -> int:
    """
    1-10 score.
    Short messages or very long gaps = lower engagement.
    Urgent punctuation or long messages = higher engagement.
    """
    length = len(text.split())
    base = min(10, max(1, length // 8))   # 1 per ~8 words, cap at 10

    # Urgency signals
    if "!!!" in text or "???" in text:
        base = min(10, base + 2)
    if text.endswith("...") or "…" in text:
        base = max(1, base - 1)           # trailing off = disengaged

    # Response time penalty (if provided)
    if response_time_s is not None:
        if response_time_s > 3600:       # >1 hour gap
            base = max(1, base - 2)
        elif response_time_s > 86400:    # >1 day
            base = max(1, base - 3)

    return base


def detect_triggers(text: str) -> list[str]:
    """Return list of detected trigger categories based on keywords."""
    lower = text.lower()
    triggers = []
    if any(k in lower for k in WORK_STRESS_KEYWORDS):
        triggers.append("work_stress")
    if any(k in lower for k in LONELINESS_KEYWORDS):
        triggers.append("loneliness")
    return triggers


def calculate_baseline(scores: list[float]) -> float:
    """Rolling mean of the N most recent sentiment scores."""
    if not scores:
        return 0.0
    return sum(scores) / len(scores)


# ── Main entry point ───────────────────────────────────────────────────────────

def analyse_message(
    text: str,
    user_baseline: Optional[float],
    response_time_s: Optional[float] = None,
) -> SentimentResult:
    cleaned = clean_text(text)
    raw = score_sentiment(cleaned)
    engagement = compute_engagement_score(text, response_time_s)
    triggers = detect_triggers(cleaned)

    change = None
    shift = False
    if user_baseline is not None:
        change = raw - user_baseline
        shift = abs(change) >= MOOD_SHIFT_THRESHOLD

    return SentimentResult(
        raw_score=raw,
        adjusted_score=raw,
        engagement_score=engagement,
        detected_triggers=triggers,
        change_from_baseline=change,
        mood_shift_detected=shift,
    )


def should_recalculate_baseline(conversations_since_baseline: int) -> bool:
    """Recalculate after every BASELINE_MAX_CONVERSATIONS new messages."""
    return conversations_since_baseline >= BASELINE_MAX_CONVERSATIONS
