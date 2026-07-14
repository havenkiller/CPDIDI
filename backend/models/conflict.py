from sqlalchemy import Column, Integer, String, Text, Boolean, DateTime, ForeignKey, JSON, func
from database import Base


class Conflict(Base):
    __tablename__ = "conflicts"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    title = Column(String(100), nullable=True)
    description = Column(Text, nullable=False)

    # 本人信息
    self_mbti = Column(String(4), nullable=True)
    self_zodiac = Column(String(20), nullable=True)
    self_gender = Column(String(4), nullable=True)

    # 对方信息
    partner_mbti = Column(String(4), nullable=True)
    partner_zodiac = Column(String(20), nullable=True)
    partner_gender = Column(String(4), nullable=True)

    # AI 分析结果
    screenshot_url = Column(String(500), nullable=True)
    analysis_raw = Column(JSON, nullable=True)
    root_cause = Column(Text, nullable=True)
    apology_focus = Column(Text, nullable=True)
    action_tips = Column(Text, nullable=True)
    tags = Column(JSON, nullable=True)

    # 共享
    is_shared = Column(Boolean, default=False)
    partner_read = Column(Boolean, default=False)

    created_at = Column(DateTime, server_default=func.now())
