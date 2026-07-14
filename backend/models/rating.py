from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey, func, UniqueConstraint
from database import Base

class ConflictRating(Base):
    __tablename__ = "conflict_ratings"
    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    conflict_id = Column(Integer, ForeignKey("conflicts.id"), nullable=False, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    rating = Column(String(10), nullable=False)  # "correct" | "incorrect"
    created_at = Column(DateTime, server_default=func.now())
    __table_args__ = (UniqueConstraint("conflict_id", "user_id", name="uq_conflict_user_rating"),)
