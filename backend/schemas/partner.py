from pydantic import BaseModel
from typing import Optional


class BindPartnerRequest(BaseModel):
    invite_code: str


class PartnerInfo(BaseModel):
    id: int
    nickname: str
    mbti: Optional[str] = None
    zodiac: Optional[str] = None
    gender: Optional[str] = None
