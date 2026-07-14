from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


class RateConflictRequest(BaseModel):
    rating: str  # "correct" | "incorrect"


class RateConflictResponse(BaseModel):
    id: int
    conflict_id: int
    rating: str
    message: str


class ShareAnalysisRequest(BaseModel):
    share_type: str  # "anonymous" | "nickname"
    description_truncated: Optional[str] = None


class ShareAnalysisResponse(BaseModel):
    id: int
    message: str


class FeedItem(BaseModel):
    id: int
    post_type: str  # "share" | "post"
    user_id: Optional[int] = None
    share_type: Optional[str] = None
    nickname: Optional[str] = None
    content: Optional[str] = None
    description_truncated: Optional[str] = None
    root_cause: Optional[str] = None
    tags: List[str] = []
    like_count: int = 0
    has_liked: bool = False
    created_at: datetime

    class Config:
        from_attributes = True


class CreatePostRequest(BaseModel):
    content: str
