from pydantic import BaseModel, Field
from typing import Optional


class RegisterRequest(BaseModel):
    nickname: str
    email: str
    password: str
    verification_code: str = Field(..., min_length=6, max_length=6)
    mbti: Optional[str] = None
    zodiac: Optional[str] = None
    gender: Optional[str] = None
    partner_mbti: Optional[str] = None
    partner_zodiac: Optional[str] = None
    partner_gender: Optional[str] = None


class SendCodeRequest(BaseModel):
    email: str
    purpose: str = Field(..., pattern="^(register|reset_password)$")


class VerifyCodeRequest(BaseModel):
    email: str
    code: str = Field(..., min_length=6, max_length=6)
    purpose: str = Field(..., pattern="^(register|reset_password)$")


class ResetPasswordRequest(BaseModel):
    email: str
    code: str = Field(..., min_length=6, max_length=6)
    new_password: str = Field(..., min_length=6)


class LoginRequest(BaseModel):
    email: str
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user_id: int


class UserProfile(BaseModel):
    id: int
    nickname: str
    email: str
    mbti: Optional[str] = None
    zodiac: Optional[str] = None
    gender: Optional[str] = None
    partner_mbti: Optional[str] = None
    partner_zodiac: Optional[str] = None
    partner_gender: Optional[str] = None
    partner_id: Optional[int] = None

    class Config:
        from_attributes = True


class UpdateProfileRequest(BaseModel):
    nickname: Optional[str] = None
    mbti: Optional[str] = None
    zodiac: Optional[str] = None
    gender: Optional[str] = None
    partner_mbti: Optional[str] = None
    partner_zodiac: Optional[str] = None
    partner_gender: Optional[str] = None
