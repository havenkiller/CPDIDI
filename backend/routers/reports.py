from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import datetime, timedelta
from typing import Optional

from database import get_db
from models.user import User
from models.conflict import Conflict
from models.report import Report
from routers.auth import get_current_user

router = APIRouter(prefix="/api/reports", tags=["reports"])


@router.get("/dashboard")
def get_dashboard(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """获取仪表盘聚合数据。"""
    # 所有冲突
    conflicts = db.query(Conflict).filter(
        Conflict.user_id == current_user.id,
    ).order_by(Conflict.created_at.desc()).all()

    total = len(conflicts)
    if total == 0:
        return {
            "total_conflicts": 0,
            "this_week": 0,
            "this_month": 0,
            "top_tags": [],
            "health_score": 100,
            "repeated_patterns": [],
            "latest_analysis": None,
        }

    now = datetime.now()
    week_ago = now - timedelta(days=7)
    month_ago = now - timedelta(days=30)

    this_week = sum(1 for c in conflicts if c.created_at and c.created_at >= week_ago)
    this_month = sum(1 for c in conflicts if c.created_at and c.created_at >= month_ago)

    # 标签统计
    tag_counter: dict[str, int] = {}
    for c in conflicts:
        if c.tags:
            for tag in c.tags:
                tag_counter[tag] = tag_counter.get(tag, 0) + 1

    top_tags = sorted(tag_counter.items(), key=lambda x: -x[1])[:5]
    top_tags_list = [{"tag": t, "count": c} for t, c in top_tags]

    # 健康评分（基于冲突频率）
    # 基准100分，每次冲突扣分，最近的影响更大
    score = 100
    for i, c in enumerate(conflicts):
        age_days = (now - c.created_at).days if c.created_at else 30
        # 最近的冲突扣分更多
        penalty = max(0, 10 - age_days * 0.5)
        score -= penalty
    score = max(0, min(100, int(score)))

    # 重复模式检测
    repeated = []
    for tag, count in tag_counter.items():
        if count >= 2:
            repeated.append({"tag": tag, "count": count})

    # 最新一次分析摘要
    latest = conflicts[0]
    latest_summary = {
        "id": latest.id,
        "description": latest.description[:100] + ("..." if len(latest.description) > 100 else ""),
        "tags": latest.tags or [],
        "created_at": latest.created_at.isoformat() if latest.created_at else None,
        "root_cause": latest.root_cause[:100] + "..." if latest.root_cause and len(latest.root_cause) > 100 else (latest.root_cause or ""),
    }

    return {
        "total_conflicts": total,
        "this_week": this_week,
        "this_month": this_month,
        "top_tags": top_tags_list,
        "health_score": score,
        "repeated_patterns": repeated,
        "latest_analysis": latest_summary,
    }


@router.get("/weekly")
def get_weekly_report(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """获取本周 AI 周报。"""
    now = datetime.now()
    week_start = now - timedelta(days=7)

    # 找已存在的周报
    report = db.query(Report).filter(
        Report.user_id == current_user.id,
        Report.report_type == "weekly",
        Report.period_start >= week_start,
    ).order_by(Report.created_at.desc()).first()

    if report:
        return {
            "id": report.id,
            "summary": report.summary,
            "metrics": report.metrics,
            "period_start": report.period_start.isoformat(),
            "period_end": report.period_end.isoformat(),
            "created_at": report.created_at.isoformat(),
        }

    # 没有周报 → 返回提示
    return {"message": "No weekly report yet. Generate one?", "can_generate": True}


@router.post("/generate")
def generate_weekly_report(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """生成本周 AI 周报。"""
    from services.deepseek_api import analyze_conflict_sync

    now = datetime.now()
    week_start = now - timedelta(days=7)

    conflicts = db.query(Conflict).filter(
        Conflict.user_id == current_user.id,
        Conflict.created_at >= week_start,
    ).order_by(Conflict.created_at.desc()).all()

    if not conflicts:
        return {"message": "No conflicts this week. Nothing to report.", "generated": False}

    # 构建周报数据
    tag_counter: dict[str, int] = {}
    for c in conflicts:
        if c.tags:
            for tag in c.tags:
                tag_counter[tag] = tag_counter.get(tag, 0) + 1

    top_tags = sorted(tag_counter.items(), key=lambda x: -x[1])[:3]
    conflict_summaries = "\n".join([
        f"- {c.description[:100]} (标签: {', '.join(c.tags or [])})"
        for c in conflicts[:5]
    ])

    # 用 DeepSeek 生成周报
    prompt = f"""你是一个亲密关系顾问。请根据用户本周的情侣矛盾记录，生成一份简短温暖的周报。

本周共有 {len(conflicts)} 次矛盾记录。
主要矛盾类型：{', '.join([f'{t}({c}次)' for t, c in top_tags])}

具体记录：
{conflict_summaries}

请输出 JSON 格式的周报：
{{
  "summary": "本周关系回顾，200-300字。总结主要矛盾模式，指出值得注意的趋势，语气温暖但不煽情",
  "suggestion": "给出一条具体的下周改善建议，50-100字"
}}
"""

    try:
        import httpx, json
        from config import get_settings
        settings = get_settings()

        resp = httpx.post(
            settings.DEEPSEEK_API_URL,
            headers={
                "Authorization": f"Bearer {settings.DEEPSEEK_API_KEY}",
                "Content-Type": "application/json",
            },
            json={
                "model": settings.DEEPSEEK_MODEL,
                "messages": [
                    {"role": "system", "content": "你是一个温暖专业的亲密关系顾问。输出必须为严格的JSON格式。"},
                    {"role": "user", "content": prompt},
                ],
                "temperature": 0.7,
                "max_tokens": 1024,
            },
            timeout=30.0,
        )

        content = resp.json()["choices"][0]["message"]["content"]
        content = content.strip()
        if content.startswith("```json"):
            content = content[7:]
        elif content.startswith("```"):
            content = content[3:]
        if content.endswith("```"):
            content = content[:-3]
        content = content.strip()
        result = json.loads(content)

        summary = result.get("summary", "")
        suggestion = result.get("suggestion", "")
    except Exception:
        summary = f"本周共记录了 {len(conflicts)} 次矛盾。主要涉及：{', '.join([t for t, c in top_tags])}。建议多关注这些方面，加强沟通。"
        suggestion = "每天花10分钟聊一聊当天的感受，不要等问题积累。"

    # 保存周报到数据库
    report = Report(
        user_id=current_user.id,
        report_type="weekly",
        period_start=week_start,
        period_end=now,
        summary=f"{summary}\n\n💡 改善建议：{suggestion}",
        metrics={
            "total_conflicts": len(conflicts),
            "top_tags": [{"tag": t, "count": c} for t, c in top_tags],
        },
    )
    db.add(report)
    db.commit()
    db.refresh(report)

    return {
        "id": report.id,
        "summary": report.summary,
        "metrics": report.metrics,
        "period_start": report.period_start.isoformat(),
        "period_end": report.period_end.isoformat(),
        "created_at": report.created_at.isoformat(),
        "generated": True,
    }
