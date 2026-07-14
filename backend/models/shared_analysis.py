from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, JSON, func
from database import Base

class SharedAnalysis(Base):
    __tablename__ = "shared_analyses"
    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    conflict_id = Column(Integer, ForeignKey("conflicts.id"), nullable=False, unique=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    share_type = Column(String(10), nullable=False)  # "anonymous" | "nickname"
    description_truncated = Column(Text, nullable=True)
    root_cause = Column(Text, nullable=True)
    tags = Column(JSON, nullable=True)
    like_count = Column(Integer, default=0)
    created_at = Column(DateTime, server_default=func.now())
