from pydantic import BaseModel
from typing import Optional, List
from datetime import date, datetime

class CreateAnniversaryRequest(BaseModel):
    name: str
    date: str  # "YYYY-MM-DD"
    reminder_days: int = 0

class AnniversaryResponse(BaseModel):
    id: int
    name: str
    original_date: date
    days_since: int
    next_date: str
    days_until: int
    reminder_days: int
    created_at: datetime
    class Config:
        from_attributes = True

class NextAnniversaryResponse(BaseModel):
    id: int
    name: str
    original_date: date
    days_since: int
    next_date: str
    days_until: int
