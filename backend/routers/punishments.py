from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime

from database import get_db
from models.user import User
from models.punishment import Punishment
from models.conflict import Conflict
from schemas.punishment import DrawPunishmentResponse, PunishmentListItem
from routers.auth import get_current_user
from services.punishment_ai import generate_punishment

router = APIRouter(prefix="/api/punishments", tags=["punishments"])


@router.post("/draw", response_model=DrawPunishmentResponse)
def draw_punishment(
    conflict_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """为指定冲突抽取盲盒惩罚（AI 动态生成）。"""
    conflict = db.query(Conflict).filter(
        Conflict.id == conflict_id,
        Conflict.user_id == current_user.id,
    ).first()
    if not conflict:
        raise HTTPException(status_code=404, detail="Conflict not found")

    # 检查是否已有惩罚
    existing = db.query(Punishment).filter(
        Punishment.conflict_id == conflict_id,
        Punishment.creator_id == current_user.id,
    ).first()
    if existing:
        raise HTTPException(status_code=400, detail="This conflict already has a punishment")

    # AI 生成惩罚
    result = generate_punishment(
        description=conflict.description,
        root_cause=conflict.root_cause or "",
    )

    punishment = Punishment(
        conflict_id=conflict_id,
        creator_id=current_user.id,
        punishment_type=result.get("punishment_type", "action"),
        content=result.get("content", "做一件让对方开心的事"),
        status="pending",
    )
    db.add(punishment)
    db.commit()
    db.refresh(punishment)

    return DrawPunishmentResponse(
        id=punishment.id,
        punishment_type=punishment.punishment_type,
        content=punishment.content,
        status=punishment.status,
    )


@router.put("/{punishment_id}/complete", response_model=DrawPunishmentResponse)
def complete_punishment(
    punishment_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """标记惩罚已完成。"""
    punishment = db.query(Punishment).filter(
        Punishment.id == punishment_id,
        Punishment.creator_id == current_user.id,
    ).first()
    if not punishment:
        raise HTTPException(status_code=404, detail="Punishment not found")
    if punishment.status == "completed":
        raise HTTPException(status_code=400, detail="Punishment already completed")

    punishment.status = "completed"
    punishment.completed_at = datetime.now()
    db.commit()
    db.refresh(punishment)

    return DrawPunishmentResponse(
        id=punishment.id,
        punishment_type=punishment.punishment_type,
        content=punishment.content,
        status=punishment.status,
    )


@router.get("", response_model=list[PunishmentListItem])
def list_punishments(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """查看自己的惩罚历史。"""
    punishments = (
        db.query(Punishment)
        .filter(Punishment.creator_id == current_user.id)
        .order_by(Punishment.created_at.desc())
        .all()
    )
    return [
        PunishmentListItem(
            id=p.id,
            conflict_id=p.conflict_id,
            punishment_type=p.punishment_type,
            content=p.content,
            status=p.status,
            created_at=p.created_at,
        )
        for p in punishments
    ]
