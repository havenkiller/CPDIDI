from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


class CreateExpenseRequest(BaseModel):
    title: str
    total_amount: float
    split_mode: str  # "full" | "aa" | "custom"
    my_share: Optional[float] = None
    partner_share: Optional[float] = None
    category: str = "其他"
    expense_date: Optional[str] = None
    partner_visible: bool = True
    note: Optional[str] = None


class ExpenseResponse(BaseModel):
    id: int
    title: str
    total_amount: float
    split_mode: str
    my_share: float
    partner_share: float
    category: str
    expense_date: datetime
    partner_visible: bool
    note: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


class ExpenseSummary(BaseModel):
    total_this_month: float
    my_total_share: float
    partner_total_share: float
    settlement: float
    settlement_label: str
    by_category: List[dict] = []
