from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class AnalyzeRequest(BaseModel):
    description: str
    self_mbti: Optional[str] = None
    self_zodiac: Optional[str] = None
    self_gender: Optional[str] = None
    partner_mbti: Optional[str] = None
    partner_zodiac: Optional[str] = None
    partner_gender: Optional[str] = None


class AnalyzeResponse(BaseModel):
    id: int
    root_cause: str
    apology_focus: str
    action_tips: str
    tags: list[str] = []


class SaveConflictRequest(BaseModel):
    description: str
    self_mbti: Optional[str] = None
    self_zodiac: Optional[str] = None
    self_gender: Optional[str] = None
    partner_mbti: Optional[str] = None
    partner_zodiac: Optional[str] = None
    partner_gender: Optional[str] = None
    root_cause: str
    apology_focus: str
    action_tips: str


class ConflictListItem(BaseModel):
    id: int
    title: Optional[str]
    description: str
    tags: list[str] = []
    created_at: datetime


class ConflictDetail(BaseModel):
    id: int
    user_id: int
    title: Optional[str]
    description: str
    self_mbti: Optional[str]
    self_zodiac: Optional[str]
    self_gender: Optional[str]
    partner_mbti: Optional[str]
    partner_zodiac: Optional[str]
    partner_gender: Optional[str]
    root_cause: Optional[str]
    apology_focus: Optional[str]
    action_tips: Optional[str]
    tags: list[str] = []
    is_shared: bool
    created_at: datetime

    class Config:
        from_attributes = True
