from sqlalchemy import Column, String, DateTime, Float, JSON, ForeignKey
from sqlalchemy.orm import relationship
from .user_profile import Base
from datetime import datetime
import uuid


class JournalEntry(Base):
    __tablename__ = "journal_entries"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String, ForeignKey("user_profiles.user_id"), nullable=False, index=True)
    content = Column(String, nullable=False)
    mood_label = Column(String, nullable=True)           # predicted mood
    mood_confidence = Column(Float, nullable=True)
    mood_scores = Column(JSON, nullable=True)            # all label scores
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("UserProfile", backref="journal_entries")
