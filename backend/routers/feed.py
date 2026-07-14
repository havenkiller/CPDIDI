from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List

from database import get_db
from models.user import User
from models.shared_analysis import SharedAnalysis
from models.share_like import ShareLike
from models.feed_post import FeedPost
from schemas.rating import FeedItem, CreatePostRequest
from routers.auth import get_current_user

router = APIRouter(prefix="/api/feed", tags=["feed"])


@router.get("", response_model=List[FeedItem])
def get_feed(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=50),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get public feed: shared analyses + standalone text posts."""
    # Fetch shared analyses
    shared_list = (
        db.query(SharedAnalysis)
        .order_by(SharedAnalysis.created_at.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
        .all()
    )

    # Fetch standalone posts
    post_list = (
        db.query(FeedPost)
        .order_by(FeedPost.created_at.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
        .all()
    )

    # Merge: interleave by created_at, respecting page boundaries
    combined = []
    i = j = 0
    while i < len(shared_list) and j < len(post_list):
        if shared_list[i].created_at >= post_list[j].created_at:
            combined.append(("share", shared_list[i]))
            i += 1
        else:
            combined.append(("post", post_list[j]))
            j += 1
    combined.extend(("share", s) for s in shared_list[i:])
    combined.extend(("post", p) for p in post_list[j:])

    result = []
    for post_type, item in combined:
        if post_type == "share":
            s = item
            user = db.query(User).filter(User.id == s.user_id).first()
            has_liked = db.query(ShareLike).filter(
                ShareLike.shared_analysis_id == s.id,
                ShareLike.user_id == current_user.id,
            ).first() is not None
            result.append(FeedItem(
                id=s.id,
                post_type="share",
                user_id=s.user_id,
                share_type=s.share_type,
                nickname=user.nickname if user and s.share_type == "nickname" else None,
                description_truncated=s.description_truncated,
                root_cause=s.root_cause or "",
                tags=s.tags or [],
                like_count=s.like_count or 0,
                has_liked=has_liked,
                created_at=s.created_at,
            ))
        else:
            p = item
            user = db.query(User).filter(User.id == p.user_id).first()
            result.append(FeedItem(
                id=p.id,
                post_type="post",
                user_id=p.user_id,
                nickname=user.nickname if user else None,
                content=p.content,
                like_count=0,
                has_liked=False,
                created_at=p.created_at,
            ))

    # Apply page slicing after merge
    start = (page - 1) * page_size
    return result[start:start + page_size]


@router.delete("/{shared_id}")
def delete_shared_analysis(
    shared_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Delete a shared analysis (owner only)."""
    shared = db.query(SharedAnalysis).filter(SharedAnalysis.id == shared_id).first()
    if not shared:
        raise HTTPException(status_code=404, detail="Not found")
    if shared.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="You can only delete your own posts")

    # Delete associated likes first
    db.query(ShareLike).filter(ShareLike.shared_analysis_id == shared_id).delete()
    db.delete(shared)
    db.commit()
    return {"message": "Shared analysis deleted successfully"}


@router.post("/posts")
def create_post(
    req: CreatePostRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Create a standalone text post."""
    if not req.content or not req.content.strip():
        raise HTTPException(status_code=400, detail="Content cannot be empty")

    post = FeedPost(
        user_id=current_user.id,
        content=req.content.strip(),
    )
    db.add(post)
    db.commit()
    db.refresh(post)

    user = db.query(User).filter(User.id == current_user.id).first()
    return FeedItem(
        id=post.id,
        post_type="post",
        user_id=post.user_id,
        nickname=user.nickname if user else None,
        content=post.content,
        like_count=0,
        has_liked=False,
        created_at=post.created_at,
    )


@router.delete("/posts/{post_id}")
def delete_post(
    post_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Delete a text post (owner only)."""
    post = db.query(FeedPost).filter(FeedPost.id == post_id).first()
    if not post:
        raise HTTPException(status_code=404, detail="Not found")
    if post.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="You can only delete your own posts")

    db.delete(post)
    db.commit()
    return {"message": "Post deleted successfully"}
