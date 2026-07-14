from sqlalchemy import Column, Integer, String, Boolean, DateTime, func
from database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    nickname = Column(String(50), nullable=False)
    email = Column(String(100), unique=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    is_verified = Column(Boolean, default=False, nullable=False)
    mbti = Column(String(4), nullable=True)
    zodiac = Column(String(20), nullable=True)
    gender = Column(String(4), nullable=True)
    partner_mbti = Column(String(4), nullable=True)
    partner_zodiac = Column(String(20), nullable=True)
    partner_gender = Column(String(4), nullable=True)
    partner_id = Column(Integer, nullable=True)
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())
