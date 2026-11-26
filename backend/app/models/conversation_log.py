from sqlalchemy import Column, String, Text, Float, Integer, Boolean, DateTime, JSON, ForeignKey
from sqlalchemy.orm import relationship
from .user_profile import Base
from datetime import datetime
import uuid


class ConversationLog(Base):
    """
    Every message exchange stored here.
    Sentiment fields populated by the analysis pipeline before Claude responds.
    """
    __tablename__ = "conversation_logs"

    conversation_id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String, ForeignKey("user_profiles.user_id"), nullable=False, index=True)

    # --- Message content ---
    user_message = Column(Text, nullable=False)
    ai_response = Column(Text, nullable=True)   # null while generating

    # --- Timing ---
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)
    response_time_ms = Column(Integer, nullable=True)

    # --- Sentiment (from pipeline) ---
    sentiment_score = Column(Float, nullable=True)              # -1.0 to 1.0
    sentiment_change_from_baseline = Column(Float, nullable=True)
    detected_mood_shift = Column(Boolean, default=False)        # True if deviation > 0.3

    # --- Mode at time of message ---
    active_mode = Column(String, default="friend")              # "friend" | "therapy"

    # --- Engagement ---
    engagement_score = Column(Integer, nullable=True)           # 1-10
    message_length = Column(Integer, nullable=True)

    # --- Emergency flag ---
    emergency_detected = Column(Boolean, default=False)

    # --- Raw analysis data (for debugging/V1 training) ---
    analysis_data = Column(JSON, nullable=True)

    user = relationship("UserProfile", backref="conversation_logs")
