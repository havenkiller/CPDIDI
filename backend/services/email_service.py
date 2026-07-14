import smtplib
import logging
import random
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from typing import Optional

logger = logging.getLogger(__name__)


class EmailService:
    def __init__(
        self,
        smtp_host: str,
        smtp_port: int,
        smtp_user: str,
        smtp_password: str,
        from_email: str,
        use_tls: bool = True,
    ):
        self.smtp_host = smtp_host
        self.smtp_port = smtp_port
        self.smtp_user = smtp_user
        self.smtp_password = smtp_password
        self.from_email = from_email
        self.use_tls = use_tls

    def send_email(self, subject: str, html_content: str, to: str) -> bool:
        """发送邮件"""
        try:
            msg = MIMEMultipart("alternative")
            msg["Subject"] = subject
            msg["From"] = self.from_email
            msg["To"] = to

            # 纯文本备用（重要信息重复一遍）
            plain = f"CPdidi - {subject}\n\n此邮件包含重要信息，请查看 HTML 版本以获得完整内容。"
            msg.attach(MIMEText(plain, "plain", "utf-8"))
            # HTML 版本
            msg.attach(MIMEText(html_content, "html", "utf-8"))

            server = smtplib.SMTP(self.smtp_host, self.smtp_port)
            if self.use_tls:
                server.starttls()
            server.login(self.smtp_user, self.smtp_password)
            server.sendmail(self.from_email, [to], msg.as_string())
            server.quit()

            logger.info(f"邮件发送成功: {subject} -> {to}")
            return True
        except smtplib.SMTPAuthenticationError as e:
            logger.error(f"邮件发送失败[SMTP认证错误]: {e}")
            return False
        except smtplib.SMTPException as e:
            logger.error(f"邮件发送失败[SMTP错误]: {e}")
            return False
        except Exception as e:
            logger.error(f"邮件发送失败[未知错误]: {e}")
            return False

    def send_verification_code(self, email: str, code: str, purpose: str) -> bool:
        """发送验证码邮件（自定义 CPdidi 主题模板）"""
        if purpose == "register":
            subject = "💕 欢迎来到 CPdidi - 邮箱验证"
            html = self._build_register_template(code)
        else:
            subject = "🔐 CPdidi - 密码重置验证"
            html = self._build_reset_template(code)

        return self.send_email(subject, html, to=email)

    # ===== 自定义邮件模板（CPdidi 情侣关系分析主题） =====

    def _build_register_template(self, code: str) -> str:
        return f"""<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="margin:0;padding:0;background:#f5f0ed;font-family:'Segoe UI',Arial,sans-serif;">
  <div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:20px;overflow:hidden;box-shadow:0 4px 24px rgba(45,27,20,0.08);">
    <!-- 暖色珊瑚头部 -->
    <div style="background:linear-gradient(135deg,#E8735A 0%,#f5a090 100%);padding:36px 40px 28px;text-align:center;">
      <div style="font-size:48px;margin-bottom:6px;">💕</div>
      <h1 style="color:#ffffff;margin:0;font-size:22px;font-weight:600;">欢迎来到 CPdidi</h1>
      <p style="color:rgba(255,255,255,0.9);margin:6px 0 0;font-size:14px;">每一段关系，都值得被温柔对待</p>
    </div>
    <!-- 内容区 -->
    <div style="padding:36px 40px 32px;">
      <p style="color:#2D1B14;font-size:15px;line-height:1.6;margin:0 0 8px;">你好，</p>
      <p style="color:#2D1B14;font-size:15px;line-height:1.6;margin:0 0 24px;">
        欢迎注册 CPdidi —— 用 AI 帮你读懂 TA 为什么生气。<br>
        请使用以下验证码完成邮箱验证：
      </p>
      <!-- 验证码区域 -->
      <div style="text-align:center;margin:28px 0;">
        <div style="display:inline-block;background:#FFF8F5;border:2px dashed #E8735A;border-radius:14px;padding:18px 44px;letter-spacing:14px;">
          <span style="font-size:38px;font-weight:700;color:#E8735A;font-family:'Courier New',monospace;">{code}</span>
        </div>
      </div>
      <p style="color:#8B7A70;font-size:13px;line-height:1.6;margin:24px 0 0;text-align:center;">
        验证码有效期为 <strong>10 分钟</strong>，请勿泄露给他人。<br>
        如非本人操作，请忽略此邮件。
      </p>
    </div>
    <!-- 底部 -->
    <div style="background:#FFF8F5;padding:16px 40px;text-align:center;border-top:1px solid #f0e6e0;">
      <p style="color:#B8A89E;font-size:12px;margin:0;">
        CPdidi · 情侣矛盾根本原因分析器<br>
        此邮件由系统自动发送，请勿回复
      </p>
    </div>
  </div>
</body>
</html>"""

    def _build_reset_template(self, code: str) -> str:
        return f"""<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="margin:0;padding:0;background:#f5f0ed;font-family:'Segoe UI',Arial,sans-serif;">
  <div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:20px;overflow:hidden;box-shadow:0 4px 24px rgba(45,27,20,0.08);">
    <!-- 薄荷色冷静头部 -->
    <div style="background:linear-gradient(135deg,#6BB5B5 0%,#9dd5d5 100%);padding:36px 40px 28px;text-align:center;">
      <div style="font-size:48px;margin-bottom:6px;">🔐</div>
      <h1 style="color:#ffffff;margin:0;font-size:22px;font-weight:600;">密码重置验证</h1>
      <p style="color:rgba(255,255,255,0.9);margin:6px 0 0;font-size:14px;">冷静一下，我们帮你找回账号</p>
    </div>
    <!-- 内容区 -->
    <div style="padding:36px 40px 32px;">
      <p style="color:#2D1B14;font-size:15px;line-height:1.6;margin:0 0 8px;">你好，</p>
      <p style="color:#2D1B14;font-size:15px;line-height:1.6;margin:0 0 24px;">
        你正在申请重置 CPdidi 账号的密码，<br>
        请使用以下验证码完成身份验证：
      </p>
      <!-- 验证码区域 -->
      <div style="text-align:center;margin:28px 0;">
        <div style="display:inline-block;background:#f0faf8;border:2px dashed #6BB5B5;border-radius:14px;padding:18px 44px;letter-spacing:14px;">
          <span style="font-size:38px;font-weight:700;color:#6BB5B5;font-family:'Courier New',monospace;">{code}</span>
        </div>
      </div>
      <p style="color:#8B7A70;font-size:13px;line-height:1.6;margin:24px 0 0;text-align:center;">
        验证码有效期为 <strong>10 分钟</strong>，请勿泄露给他人。<br>
        如非本人操作，请忽略此邮件。
      </p>
    </div>
    <!-- 底部 -->
    <div style="background:#FFF8F5;padding:16px 40px;text-align:center;border-top:1px solid #f0e6e0;">
      <p style="color:#B8A89E;font-size:12px;margin:0;">
        CPdidi · 情侣矛盾根本原因分析器<br>
        此邮件由系统自动发送，请勿回复
      </p>
    </div>
  </div>
</body>
</html>"""


# 全局单例
_email_service: Optional[EmailService] = None


def init_email_service(
    smtp_host: str,
    smtp_port: int,
    smtp_user: str,
    smtp_password: str,
    from_email: str,
    use_tls: bool = True,
) -> Optional[EmailService]:
    """初始化邮件服务（在应用启动时调用）"""
    global _email_service
    if not smtp_user or not smtp_password:
        logger.warning("SMTP 未配置，邮件服务不可用")
        _email_service = None
        return None
    _email_service = EmailService(
        smtp_host=smtp_host,
        smtp_port=smtp_port,
        smtp_user=smtp_user,
        smtp_password=smtp_password,
        from_email=from_email,
        use_tls=use_tls,
    )
    return _email_service


def get_email_service() -> Optional[EmailService]:
    return _email_service


def generate_code() -> str:
    """生成 6 位随机数字验证码"""
    return str(random.randint(100000, 999999))
