from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from datetime import datetime, date
from typing import List, Optional

from database import get_db
from models.user import User
from models.expense import Expense
from schemas.expense import CreateExpenseRequest, ExpenseResponse, ExpenseSummary
from routers.auth import get_current_user

router = APIRouter(prefix="/api/expenses", tags=["expenses"])


@router.post("", response_model=ExpenseResponse)
def create_expense(
    req: CreateExpenseRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """创建账单，根据分摊模式自动计算各自承担金额。"""
    total = round(req.total_amount, 2)

    if req.split_mode == "full":
        my_share = total
        partner_share = 0.0
    elif req.split_mode == "aa":
        half = round(total / 2, 2)
        my_share = half
        partner_share = half
    elif req.split_mode == "custom":
        # 自定义模式：须提供 my_share 和 partner_share
        if req.my_share is None or req.partner_share is None:
            raise HTTPException(status_code=400, detail="自定义分摊需提供 my_share 和 partner_share")
        my_share = round(req.my_share, 2)
        partner_share = round(req.partner_share, 2)
        if abs(my_share + partner_share - total) > 0.01:
            raise HTTPException(status_code=400, detail=f"分摊金额之和({my_share + partner_share})与总金额({total})不一致")
    else:
        raise HTTPException(status_code=400, detail="分摊模式无效")

    expense_date = datetime.strptime(req.expense_date, "%Y-%m-%d") if req.expense_date else datetime.now()
    expense = Expense(
        user_id=current_user.id,
        partner_id=current_user.partner_id,
        title=req.title,
        total_amount=total,
        split_mode=req.split_mode,
        my_share=my_share,
        partner_share=partner_share,
        category=req.category,
        expense_date=expense_date,
        partner_visible=req.partner_visible,
        note=req.note,
    )
    db.add(expense)
    db.commit()
    db.refresh(expense)
    return expense


@router.get("", response_model=List[ExpenseResponse])
def list_expenses(
    category: Optional[str] = Query(None),
    month: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """账单列表，支持分类和月份筛选。"""
    query = db.query(Expense).filter(
        (Expense.user_id == current_user.id) |
        ((Expense.partner_id == current_user.id) & (Expense.partner_visible == True))
    )
    if category:
        query = query.filter(Expense.category == category)
    if month:
        try:
            y, m = month.split("-")
            start = datetime(int(y), int(m), 1)
            end = datetime(int(y) + 1, 1, 1) if int(m) == 12 else datetime(int(y), int(m) + 1, 1)
            query = query.filter(Expense.expense_date >= start, Expense.expense_date < end)
        except ValueError:
            pass
    return query.order_by(Expense.expense_date.desc()).all()


@router.get("/summary", response_model=ExpenseSummary)
def get_summary(
    month: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """月度汇总：我承担总额、对方承担总额、结算差额（委婉用语）。"""
    today = date.today()
    if month:
        try:
            y, m = month.split("-")
            month_start = datetime(int(y), int(m), 1)
        except ValueError:
            month_start = datetime(today.year, today.month, 1)
    else:
        month_start = datetime(today.year, today.month, 1)
    month_end = datetime(month_start.year + 1, 1, 1) if month_start.month == 12 else datetime(month_start.year, month_start.month + 1, 1)

    expenses = db.query(Expense).filter(
        (Expense.user_id == current_user.id) |
        ((Expense.partner_id == current_user.id) & (Expense.partner_visible == True)),
        Expense.expense_date >= month_start,
        Expense.expense_date < month_end,
    ).all()

    total = my_total = partner_total = 0.0
    cat_totals = {}
    for e in expenses:
        total += e.total_amount
        my_total += e.my_share
        partner_total += e.partner_share
        cat = e.category or "其他"
        cat_totals[cat] = cat_totals.get(cat, 0) + e.total_amount

    # settlement: 正数=对方应给你，负数=你应给对方
    settlement = round(partner_total - my_total, 2)
    if settlement > 0:
        label = f"待结算 · 对方应给你 {settlement} 元"
    elif settlement < 0:
        label = f"待结算 · 你应给对方 {abs(settlement)} 元"
    else:
        label = "已结清"

    by_category = [{"category": k, "total": round(v, 2)} for k, v in sorted(cat_totals.items(), key=lambda x: -x[1])]

    return ExpenseSummary(
        total_this_month=round(total, 2),
        my_total_share=round(my_total, 2),
        partner_total_share=round(partner_total, 2),
        settlement=settlement,
        settlement_label=label,
        by_category=by_category,
    )


@router.delete("/{expense_id}")
def delete_expense(
    expense_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """删除账单（仅创建者可删）。"""
    expense = db.query(Expense).filter(Expense.id == expense_id, Expense.user_id == current_user.id).first()
    if not expense:
        raise HTTPException(status_code=404, detail="账单不存在")
    db.delete(expense)
    db.commit()
    return {"message": "已删除"}
