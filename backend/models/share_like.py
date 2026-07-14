from sqlalchemy import Column, Integer, DateTime, ForeignKey, func, UniqueConstraint
from database import Base

class ShareLike(Base):
    __tablename__ = "share_likes"
    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    shared_analysis_id = Column(Integer, ForeignKey("shared_analyses.id"), nullable=False, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    created_at = Column(DateTime, server_default=func.now())
    __table_args__ = (UniqueConstraint("shared_analysis_id", "user_id", name="uq_like_share_user"),)
