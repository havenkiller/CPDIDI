from pydantic import BaseModel
from typing import Optional, Any
from datetime import datetime


class DashboardResponse(BaseModel):
    total_conflicts: int
    this_week: int
    this_month: int
    top_tags: list[dict]
    health_score: int
    repeated_patterns: list[dict]
    latest_analysis: Optional[dict] = None


class WeeklyReportResponse(BaseModel):
    id: Optional[int] = None
    summary: Optional[str] = None
    metrics: Optional[Any] = None
    period_start: Optional[str] = None
    period_end: Optional[str] = None
    created_at: Optional[str] = None
    message: Optional[str] = None
    can_generate: Optional[bool] = None
    generated: Optional[bool] = None
