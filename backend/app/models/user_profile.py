from sqlalchemy import Column, String, Float, Integer, Boolean, DateTime, JSON
from sqlalchemy.orm import DeclarativeBase
from datetime import datetime
import uuid


class Base(DeclarativeBase):
    pass


class UserProfile(Base):
    """
    Dynamic per-user profile. Updated after every conversation.
    Baseline fields are null until calculated from first 5-10 conversations.
    """
    __tablename__ = "user_profiles"

    user_id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    email = Column(String, unique=True, nullable=False, index=True)
    hashed_password = Column(String, nullable=True)   # null if Firebase Auth
    firebase_uid = Column(String, unique=True, nullable=True, index=True)
    full_name = Column(String, nullable=True)
    is_active = Column(Boolean, default=True)

    # --- Personality & Style ---
    # e.g. {"formality": "casual", "avg_message_length": 42, "emoji_usage": "high"}
    writing_style = Column(JSON, nullable=True)

    # --- Emotional Baseline (calculated after 5-10 conversations) ---
    baseline_sentiment = Column(Float, nullable=True)   # -1.0 to 1.0
    baseline_mood = Column(Integer, nullable=True)      # 1-10
    mood_baseline_calculated = Column(Boolean, default=False)
    conversations_since_baseline = Column(Integer, default=0)

    # --- Triggers & Stressors ---
    # e.g. ["work deadlines", "family pressure", "loneliness"]
    known_triggers = Column(JSON, nullable=True)

    # --- Engagement Metrics ---
    # e.g. {"avg_response_time_s": 12, "avg_session_length_min": 8, "return_days": [1,3,5]}
    engagement_metrics = Column(JSON, nullable=True)

    # --- Conversation Preferences ---
    # "direct_advice" | "gentle_exploration" | "listening"
    conversation_preference = Column(String, default="gentle_exploration")

    # --- Current Mode ---
    # "friend" | "therapy"
    active_mode = Column(String, default="friend")

    # --- What works for this user ---
    # e.g. ["breathing exercises", "reframing", "venting"]
    effective_approaches = Column(JSON, nullable=True)

    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
