from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import date, datetime, timedelta
from typing import List, Optional

from database import get_db
from models.user import User
from models.anniversary import Anniversary
from schemas.anniversary import CreateAnniversaryRequest, AnniversaryResponse, NextAnniversaryResponse
from routers.auth import get_current_user

router = APIRouter(prefix="/api/anniversaries", tags=["anniversaries"])


def _calc_dates(original_date: date, today: date = None):
    if today is None:
        today = date.today()
    days_since = (today - original_date).days
    this_year = date(today.year, original_date.month, original_date.day)
    if this_year < today:
        next_date = date(today.year + 1, original_date.month, original_date.day)
    else:
        next_date = this_year
    days_until = (next_date - today).days
    return days_since, next_date.isoformat(), days_until


@router.post("", response_model=AnniversaryResponse)
def create_anniversary(
    req: CreateAnniversaryRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        parsed_date = datetime.strptime(req.date, "%Y-%m-%d").date()
    except ValueError:
        raise HTTPException(status_code=400, detail="日期格式无效，请使用 YYYY-MM-DD")
    a = Anniversary(user_id=current_user.id, name=req.name, original_date=parsed_date, reminder_days=req.reminder_days)
    db.add(a)
    db.commit()
    db.refresh(a)
    ds, nd, du = _calc_dates(a.original_date)
    return AnniversaryResponse(id=a.id, name=a.name, original_date=a.original_date, days_since=ds, next_date=nd, days_until=du, reminder_days=a.reminder_days, created_at=a.created_at)


@router.get("", response_model=List[AnniversaryResponse])
def list_anniversaries(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    anniversaries = db.query(Anniversary).filter(Anniversary.user_id == current_user.id).order_by(Anniversary.original_date.asc()).all()
    today = date.today()
    result = []
    for a in anniversaries:
        ds, nd, du = _calc_dates(a.original_date, today)
        result.append(AnniversaryResponse(id=a.id, name=a.name, original_date=a.original_date, days_since=ds, next_date=nd, days_until=du, reminder_days=a.reminder_days, created_at=a.created_at))
    return result


@router.get("/next", response_model=Optional[NextAnniversaryResponse])
def get_next_anniversary(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    anniversaries = db.query(Anniversary).filter(Anniversary.user_id == current_user.id).all()
    if not anniversaries:
        return None
    today = date.today()
    closest = None
    closest_days = float('inf')
    for a in anniversaries:
        _, nd, du = _calc_dates(a.original_date, today)
        if 0 <= du < closest_days:
            closest_days = du
            closest = (a, du)
    if not closest:
        return None
    a, du = closest
    ds, nd, _ = _calc_dates(a.original_date, today)
    return NextAnniversaryResponse(id=a.id, name=a.name, original_date=a.original_date, days_since=ds, next_date=nd, days_until=du)


@router.delete("/{anniversary_id}")
def delete_anniversary(
    anniversary_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    a = db.query(Anniversary).filter(Anniversary.id == anniversary_id, Anniversary.user_id == current_user.id).first()
    if not a:
        raise HTTPException(status_code=404, detail="纪念日不存在")
    db.delete(a)
    db.commit()
    return {"message": "已删除"}
