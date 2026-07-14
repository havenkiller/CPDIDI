from datetime import datetime, timedelta
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from jose import JWTError, jwt
from passlib.context import CryptContext
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

from database import get_db
from models.user import User
from models.verification_code import VerificationCode
from schemas.auth import (
    RegisterRequest, LoginRequest, TokenResponse,
    UserProfile, UpdateProfileRequest,
    SendCodeRequest, VerifyCodeRequest, ResetPasswordRequest,
)
from config import get_settings
from services.email_service import get_email_service, generate_code

router = APIRouter(prefix="/api/auth", tags=["auth"])
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()


def create_access_token(data: dict) -> str:
    settings = get_settings()
    to_encode = data.copy()
    expire = datetime.now() + timedelta(hours=settings.JWT_EXPIRES_HOURS)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, settings.JWT_SECRET, algorithm=settings.JWT_ALGORITHM)


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db),
) -> User:
    token = credentials.credentials
    settings = get_settings()
    try:
        payload = jwt.decode(token, settings.JWT_SECRET, algorithms=[settings.JWT_ALGORITHM])
        user_id: int = payload.get("user_id")
        if user_id is None:
            raise HTTPException(status_code=401, detail="Invalid token")
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")

    user = db.query(User).filter(User.id == user_id).first()
    if user is None:
        raise HTTPException(status_code=401, detail="User not found")
    return user


def _verify_code(db: Session, email: str, code: str, purpose: str) -> VerificationCode:
    """验证验证码：查找未使用、未过期、匹配的验证码并标记已使用"""
    record = db.query(VerificationCode).filter(
        VerificationCode.email == email,
        VerificationCode.code == code,
        VerificationCode.purpose == purpose,
        VerificationCode.is_used == False,
        VerificationCode.expires_at > datetime.now(),
    ).order_by(VerificationCode.id.desc()).first()

    if not record:
        raise HTTPException(status_code=400, detail="验证码无效或已过期")

    record.is_used = True
    db.commit()
    return record


# ===== 账号查询（忘记密码第一步） =====

def mask_email(email: str) -> str:
    """将邮箱脱敏显示，如 c***@qq.com"""
    parts = email.split("@")
    if len(parts) != 2:
        return email
    name, domain = parts
    if len(name) <= 1:
        masked = name + "***"
    else:
        masked = name[0] + "***" + name[-1]
    return f"{masked}@{domain}"


@router.post("/lookup-account")
def lookup_account(data: dict, db: Session = Depends(get_db)):
    """根据昵称或邮箱查找账号，返回脱敏邮箱"""
    account = data.get("account", "").strip().lower()
    if not account:
        raise HTTPException(status_code=400, detail="请输入账号")

    user = db.query(User).filter(
        (User.nickname == account) | (User.email == account)
    ).first()

    if not user:
        raise HTTPException(status_code=404, detail="未找到该账号")

    return {
        "nickname": user.nickname,
        "email_masked": mask_email(user.email),
        "email_full": user.email,
    }


# ===== 发送验证码 =====

@router.post("/send-code")
def send_code(req: SendCodeRequest, db: Session = Depends(get_db)):
    """发送验证码到指定邮箱（注册或重置密码）"""
    email = req.email.strip().lower()
    purpose = req.purpose

    # 检查 60 秒内是否已发送（防刷）
    recent = db.query(VerificationCode).filter(
        VerificationCode.email == email,
        VerificationCode.purpose == purpose,
        VerificationCode.created_at > datetime.now() - timedelta(seconds=60),
    ).first()
    if recent:
        raise HTTPException(status_code=429, detail="请 60 秒后再试")

    # 注册时检查邮箱是否已被注册
    if purpose == "register":
        existing = db.query(User).filter(User.email == email).first()
        if existing:
            raise HTTPException(status_code=400, detail="该邮箱已被注册")

    # 重置密码时检查邮箱是否存在
    if purpose == "reset_password":
        user = db.query(User).filter(User.email == email).first()
        if not user:
            raise HTTPException(status_code=404, detail="该邮箱未注册")

    # 生成验证码
    code = generate_code()
    expires_at = datetime.now() + timedelta(minutes=10)

    # 作废旧验证码
    db.query(VerificationCode).filter(
        VerificationCode.email == email,
        VerificationCode.purpose == purpose,
        VerificationCode.is_used == False,
    ).delete()

    # 插入新验证码
    record = VerificationCode(
        email=email,
        code=code,
        purpose=purpose,
        expires_at=expires_at,
    )
    db.add(record)
    db.commit()

    # 发送邮件
    email_service = get_email_service()
    if email_service:
        success = email_service.send_verification_code(email, code, purpose)
        if not success:
            raise HTTPException(status_code=500, detail="验证码发送失败，请稍后重试")
    else:
        logger = __import__('logging').getLogger(__name__)
        logger.warning(f"SMTP 未配置，验证码 {code} 已发送到 {email}（仅开发调试）")

    return {"message": "验证码已发送"}


# ===== 验证验证码 =====

@router.post("/verify-code")
def verify_code(req: VerifyCodeRequest, db: Session = Depends(get_db)):
    """验证验证码是否正确"""
    _verify_code(db, req.email.strip().lower(), req.code, req.purpose)
    return {"verified": True}


# ===== 重置密码 =====

@router.post("/reset-password")
def reset_password(req: ResetPasswordRequest, db: Session = Depends(get_db)):
    """验证验证码后重置密码"""
    email = req.email.strip().lower()

    # 验证验证码
    _verify_code(db, email, req.code, "reset_password")

    # 查找用户
    user = db.query(User).filter(User.email == email).first()
    if not user:
        raise HTTPException(status_code=404, detail="用户不存在")

    # 更新密码
    user.password_hash = pwd_context.hash(req.new_password)
    db.commit()

    return {"message": "密码已重置"}


# ===== 注册（修改：新增 verification_code 校验）=====

@router.post("/register", response_model=TokenResponse)
def register(req: RegisterRequest, db: Session = Depends(get_db)):
    email = req.email.strip().lower()

    # 检查邮箱是否已存在
    existing = db.query(User).filter(User.email == email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")

    # 验证验证码
    _verify_code(db, email, req.verification_code, "register")

    # 创建用户
    user = User(
        nickname=req.nickname,
        email=email,
        password_hash=pwd_context.hash(req.password),
        is_verified=True,
        mbti=req.mbti,
        zodiac=req.zodiac,
        gender=req.gender,
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    token = create_access_token({"user_id": user.id})
    return TokenResponse(access_token=token, user_id=user.id)


# ===== 登录 =====

@router.post("/login", response_model=TokenResponse)
def login(req: LoginRequest, db: Session = Depends(get_db)):
    # 支持邮箱或昵称登录
    user = db.query(User).filter(
        (User.email == req.email) | (User.nickname == req.email)
    ).first()
    if not user or not pwd_context.verify(req.password, user.password_hash):
        raise HTTPException(status_code=401, detail="邮箱或密码错误，请检查后重试")

    token = create_access_token({"user_id": user.id})
    return TokenResponse(access_token=token, user_id=user.id)


# ===== 个人资料 =====

@router.get("/me", response_model=UserProfile)
def get_profile(current_user: User = Depends(get_current_user)):
    return current_user


@router.put("/profile", response_model=UserProfile)
def update_profile(
    req: UpdateProfileRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # 重新从当前 session 获取用户对象，避免 detached instance 错误
    user = db.query(User).filter(User.id == current_user.id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    if req.nickname is not None:
        user.nickname = req.nickname
    if req.mbti is not None:
        user.mbti = req.mbti
    if req.zodiac is not None:
        user.zodiac = req.zodiac
    if req.gender is not None:
        user.gender = req.gender
    if req.partner_mbti is not None:
        user.partner_mbti = req.partner_mbti
    if req.partner_zodiac is not None:
        user.partner_zodiac = req.partner_zodiac
    if req.partner_gender is not None:
        user.partner_gender = req.partner_gender
    db.commit()
    db.refresh(user)
    return user
