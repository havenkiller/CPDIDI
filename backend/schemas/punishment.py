from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class DrawPunishmentResponse(BaseModel):
    id: int
    punishment_type: str
    content: str
    status: str


class PunishmentListItem(BaseModel):
    id: int
    conflict_id: int
    punishment_type: str
    content: str
    status: str
    created_at: datetime
