from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session
from typing import Optional

from database import get_db
from models.user import User
from models.conflict import Conflict
from models.rating import ConflictRating
from models.shared_analysis import SharedAnalysis
from schemas.conflict import AnalyzeRequest, AnalyzeResponse, ConflictListItem, ConflictDetail, SaveConflictRequest
from schemas.rating import RateConflictRequest, RateConflictResponse, ShareAnalysisRequest, ShareAnalysisResponse
from routers.auth import get_current_user
from services.deepseek_api import analyze_conflict_sync as analyze_conflict

router = APIRouter(prefix="/api/conflicts", tags=["conflicts"])


@router.post("/analyze", response_model=AnalyzeResponse)
def analyze_conflict_endpoint(
    req: AnalyzeRequest,
    current_user: User = Depends(get_current_user),
):
    """提交事件描述，AI 分析根本原因（不保存到雷区）。"""
    try:
        result = analyze_conflict(
            description=req.description,
            self_mbti=req.self_mbti or current_user.mbti or "",
            self_zodiac=req.self_zodiac or current_user.zodiac or "",
            self_gender=req.self_gender or current_user.gender or "",
            partner_mbti=req.partner_mbti or "",
            partner_zodiac=req.partner_zodiac or "",
            partner_gender=req.partner_gender or "",
        )
    except Exception as e:
        result = {
            "root_cause": f"（AI 分析暂时不可用：{str(e)}）",
            "apology_focus": "请稍后重试",
            "action_tips": "检查 API 配置后重试",
        }

    tags = _extract_tags(result.get("root_cause", ""))

    return AnalyzeResponse(
        id=0,  # 未保存，无数据库ID
        root_cause=result.get("root_cause", ""),
        apology_focus=result.get("apology_focus", ""),
        action_tips=result.get("action_tips", ""),
        tags=tags,
    )


@router.post("/save", response_model=AnalyzeResponse)
def save_conflict(
    req: SaveConflictRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """将分析结果保存到雷区。"""
    tags = _extract_tags(req.root_cause)

    conflict = Conflict(
        user_id=current_user.id,
        description=req.description,
        self_mbti=req.self_mbti or current_user.mbti,
        self_zodiac=req.self_zodiac or current_user.zodiac,
        self_gender=req.self_gender or current_user.gender,
        partner_mbti=req.partner_mbti,
        partner_zodiac=req.partner_zodiac,
        partner_gender=req.partner_gender,
        root_cause=req.root_cause,
        apology_focus=req.apology_focus,
        action_tips=req.action_tips,
        tags=tags,
    )
    db.add(conflict)
    db.commit()
    db.refresh(conflict)

    return AnalyzeResponse(
        id=conflict.id,
        root_cause=conflict.root_cause,
        apology_focus=conflict.apology_focus,
        action_tips=conflict.action_tips,
        tags=tags,
    )


@router.delete("/{conflict_id}")
def delete_conflict(
    conflict_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """从雷区删除一条记录。"""
    conflict = db.query(Conflict).filter(
        Conflict.id == conflict_id,
        Conflict.user_id == current_user.id,
    ).first()
    if not conflict:
        raise HTTPException(status_code=404, detail="Conflict not found")

    db.delete(conflict)
    db.commit()
    return {"message": "Deleted successfully"}


@router.post("/analyze-with-image", response_model=AnalyzeResponse)
def analyze_with_image(
    description: str = Form(...),
    self_mbti: Optional[str] = Form(None),
    self_zodiac: Optional[str] = Form(None),
    self_gender: Optional[str] = Form(None),
    partner_mbti: Optional[str] = Form(None),
    partner_zodiac: Optional[str] = Form(None),
    partner_gender: Optional[str] = Form(None),
    screenshot: Optional[UploadFile] = File(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """上传聊天截图 + 事件描述进行综合分析（不保存到雷区）。"""
    screenshot_text = ""
    screenshot_url = None

    if screenshot:
        screenshot_url = f"/uploads/{screenshot.filename}"

    try:
        result = analyze_conflict(
            description=description,
            self_mbti=self_mbti or current_user.mbti or "",
            self_zodiac=self_zodiac or current_user.zodiac or "",
            self_gender=self_gender or current_user.gender or "",
            partner_mbti=partner_mbti or "",
            partner_zodiac=partner_zodiac or "",
            partner_gender=partner_gender or "",
            screenshot_text=screenshot_text,
        )
    except Exception as e:
        result = {
            "root_cause": f"（AI 分析暂时不可用：{str(e)}）",
            "apology_focus": "请稍后重试",
            "action_tips": "检查 API 配置后重试",
        }

    tags = _extract_tags(result.get("root_cause", ""))

    return AnalyzeResponse(
        id=0,
        root_cause=result.get("root_cause", ""),
        apology_focus=result.get("apology_focus", ""),
        action_tips=result.get("action_tips", ""),
        tags=tags,
    )


@router.get("", response_model=list[ConflictListItem])
def list_conflicts(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    conflicts = (
        db.query(Conflict)
        .filter(Conflict.user_id == current_user.id)
        .order_by(Conflict.created_at.desc())
        .all()
    )
    return [
        ConflictListItem(
            id=c.id,
            title=c.title,
            description=c.description[:100] + ("..." if len(c.description) > 100 else ""),
            tags=c.tags or [],
            created_at=c.created_at,
        )
        for c in conflicts
    ]


@router.get("/{conflict_id}", response_model=ConflictDetail)
def get_conflict(
    conflict_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    conflict = db.query(Conflict).filter(
        Conflict.id == conflict_id,
        Conflict.user_id == current_user.id,
    ).first()
    if not conflict:
        raise HTTPException(status_code=404, detail="Conflict not found")
    return conflict


@router.post("/{conflict_id}/rate", response_model=RateConflictResponse)
def rate_conflict(
    conflict_id: int,
    req: RateConflictRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    conflict = db.query(Conflict).filter(Conflict.id == conflict_id, Conflict.user_id == current_user.id).first()
    if not conflict:
        raise HTTPException(status_code=404, detail="Conflict not found")
    existing = db.query(ConflictRating).filter(ConflictRating.conflict_id == conflict_id, ConflictRating.user_id == current_user.id).first()
    if existing:
        existing.rating = req.rating
        db.commit()
        return RateConflictResponse(id=existing.id, conflict_id=conflict_id, rating=req.rating, message="评价已更新")
    r = ConflictRating(conflict_id=conflict_id, user_id=current_user.id, rating=req.rating)
    db.add(r)
    db.commit()
    db.refresh(r)
    return RateConflictResponse(id=r.id, conflict_id=conflict_id, rating=req.rating, message="评价已保存")


@router.post("/{conflict_id}/share", response_model=ShareAnalysisResponse)
def share_conflict(
    conflict_id: int,
    req: ShareAnalysisRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    conflict = db.query(Conflict).filter(Conflict.id == conflict_id, Conflict.user_id == current_user.id).first()
    if not conflict:
        raise HTTPException(status_code=404, detail="Conflict not found")
    rating = db.query(ConflictRating).filter(ConflictRating.conflict_id == conflict_id, ConflictRating.user_id == current_user.id, ConflictRating.rating == "correct").first()
    if not rating:
        raise HTTPException(status_code=400, detail="请先评价为「准确」后再分享")
    existing = db.query(SharedAnalysis).filter(SharedAnalysis.conflict_id == conflict_id).first()
    if existing:
        raise HTTPException(status_code=400, detail="已分享过该分析")
    desc = conflict.description or ""
    truncated = req.description_truncated or (desc[:200] + ("..." if len(desc) > 200 else ""))
    shared = SharedAnalysis(conflict_id=conflict_id, user_id=current_user.id, share_type=req.share_type, description_truncated=truncated, root_cause=conflict.root_cause, tags=conflict.tags, like_count=0)
    db.add(shared)
    conflict.is_shared = True
    db.commit()
    db.refresh(shared)
    return ShareAnalysisResponse(id=shared.id, message="分享成功")


def _extract_tags(text: str) -> list[str]:
    common_tags = [
        "沟通方式", "安全感", "被忽视", "情绪价值",
        "独立性", "信任", "期待落差", "表达方式",
        "尊重", "关心", "理解", "陪伴",
    ]
    found = []
    for tag in common_tags:
        if tag in text:
            found.append(tag)
    return found[:5]
