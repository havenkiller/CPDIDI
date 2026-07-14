from sqlalchemy import Column, Integer, String, Date, DateTime, ForeignKey, func
from database import Base

class Anniversary(Base):
    __tablename__ = "anniversaries"
    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    name = Column(String(50), nullable=False)
    original_date = Column(Date, nullable=False)
    reminder_days = Column(Integer, default=0)
    created_at = Column(DateTime, server_default=func.now())
