import sys
import os

# 将 backend 目录加入 Python 路径
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from config import get_settings
from database import init_db
from models import *  # noqa — 确保所有模型被注册
from services.email_service import init_email_service
from routers.auth import router as auth_router
from routers.conflicts import router as conflicts_router
from routers.punishments import router as punishments_router
from routers.partner import router as partner_router
from routers.reports import router as reports_router
from routers.feed import router as feed_router
from routers.expenses import router as expenses_router
from routers.anniversaries import router as anniversaries_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    # 启动时创建表
    init_db()
    print("[OK] Database tables created / verified")

    # 初始化邮件服务
    email_svc = init_email_service(
        smtp_host=settings.EMAIL_SMTP_HOST,
        smtp_port=settings.EMAIL_SMTP_PORT,
        smtp_user=settings.EMAIL_SMTP_USER,
        smtp_password=settings.EMAIL_SMTP_PASSWORD,
        from_email=settings.EMAIL_FROM,
        use_tls=settings.EMAIL_USE_TLS,
    )
    if email_svc:
        print("[OK] Email service initialized")
    else:
        print("[WARN] Email service not configured (SMTP credentials missing)")
    yield


settings = get_settings()

app = FastAPI(
    title=settings.APP_NAME,
    version="1.0.0",
    lifespan=lifespan,
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 注册路由
app.include_router(auth_router)
app.include_router(conflicts_router)
app.include_router(punishments_router)
app.include_router(partner_router)
app.include_router(reports_router)
app.include_router(feed_router)
app.include_router(expenses_router)
app.include_router(anniversaries_router)


@app.get("/api/health")
def health_check():
    return {"status": "ok", "app": settings.APP_NAME}
