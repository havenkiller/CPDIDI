import secrets
from datetime import datetime, timedelta

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database import get_db
from models.user import User
from models.invite_code import InviteCode
from schemas.partner import BindPartnerRequest, PartnerInfo
from routers.auth import get_current_user

router = APIRouter(prefix="/api/partner", tags=["partner"])


@router.post("/invite")
def generate_invite(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """生成伴侣邀请码并存入数据库。"""
    if current_user.partner_id:
        raise HTTPException(status_code=400, detail="You already have a partner")

    code = secrets.token_hex(4).upper()
    expires_at = datetime.now() + timedelta(hours=1)

    invite = InviteCode(
        code=code,
        creator_id=current_user.id,
        expires_at=expires_at,
    )
    db.add(invite)
    db.commit()

    return {"invite_code": code, "expires_in": 3600}


@router.post("/bind")
def bind_partner(
    req: BindPartnerRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """通过邀请码绑定伴侣。"""
    if current_user.partner_id:
        raise HTTPException(status_code=400, detail="You already have a partner")

    invite = db.query(InviteCode).filter(
        InviteCode.code == req.invite_code,
        InviteCode.expires_at > datetime.now(),
    ).first()
    if not invite:
        raise HTTPException(status_code=400, detail="Invalid invite code")

    partner_id = invite.creator_id
    if partner_id == current_user.id:
        raise HTTPException(status_code=400, detail="Cannot bind yourself")

    partner = db.query(User).filter(User.id == partner_id).first()
    if not partner:
        raise HTTPException(status_code=404, detail="Partner not found")
    if partner.partner_id:
        raise HTTPException(status_code=400, detail="Partner already has a partner")

    # 双向绑定
    current_user.partner_id = partner_id
    partner.partner_id = current_user.id
    db.commit()

    # 删除邀请码
    db.delete(invite)
    db.commit()

    return {"message": "Partner bound successfully", "partner_id": partner_id}


@router.get("/status", response_model=PartnerInfo | None)
def partner_status(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """查看伴侣信息。"""
    if not current_user.partner_id:
        return None

    partner = db.query(User).filter(User.id == current_user.partner_id).first()
    if not partner:
        return None

    return PartnerInfo(
        id=partner.id,
        nickname=partner.nickname,
        mbti=partner.mbti,
        zodiac=partner.zodiac,
        gender=partner.gender,
    )
