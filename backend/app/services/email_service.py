import html
import smtplib
import logging
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from typing import Optional
from app.core.config import settings

logger = logging.getLogger(__name__)


def send_smtp_email(to_email: str, subject: str, html_content: str, text_content: Optional[str] = None) -> bool:
    """
    Core SMTP sender using Python standard library smtplib.
    Supports STARTTLS on port 587 (Gmail, Outlook, Brevo, Resend, etc.)
    Gracefully logs email simulation if credentials are not yet configured in .env.
    """
    from_email = settings.EMAILS_FROM_EMAIL or settings.SMTP_USER or "noreply@itblog.dev"
    from_name = settings.EMAILS_FROM_NAME or "IT Blog"

    # In development/test mode without SMTP credentials, print clean mock log
    if not settings.SMTP_USER or not settings.SMTP_PASSWORD:
        logger.info(
            f"ℹ️ [SMTP CHƯA CẤU HÌNH - GIẢ LẬP GỬI MAIL THÀNH CÔNG]\n"
            f"  --> Người nhận: {to_email}\n"
            f"  --> Tiêu đề: {subject}\n"
            f"  --> Gợi ý: Để gửi email thật tới Gmail, vui lòng cấu hình SMTP_USER và SMTP_PASSWORD (Mật khẩu ứng dụng 16 ký tự) trong .env"
        )
        print(f"\n[EMAIL SIMULATION] To: {to_email} | Subject: {subject}")
        return True

    try:
        msg = MIMEMultipart("alternative")
        msg["Subject"] = subject
        msg["From"] = f"{from_name} <{from_email}>"
        msg["To"] = to_email

        if text_content:
            msg.attach(MIMEText(text_content, "plain", "utf-8"))
        msg.attach(MIMEText(html_content, "html", "utf-8"))

        # Gmail standard TLS port is 587
        with smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT, timeout=15) as server:
            server.ehlo()
            server.starttls()
            server.ehlo()
            server.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
            server.sendmail(from_email, [to_email], msg.as_string())

        logger.info(f"Đã gửi email thành công tới: {to_email} ({subject})")
        return True
    except Exception as e:
        logger.error(f"Lỗi khi gửi email qua Gmail SMTP tới {to_email}: {e}")
        return False


def send_welcome_email(to_email: str, user_name: str) -> bool:
    """
    Gửi email chào mừng thành viên mới gia nhập cộng đồng IT Blog.
    """
    frontend_url = settings.FRONTEND_URL.rstrip("/")
    subject = "Chào mừng bạn gia nhập cộng đồng IT Blog! 🚀"
    
    safe_name = html.escape(user_name or "")
    html_content = f"""
    <!DOCTYPE html>
    <html lang="vi">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Chào mừng bạn đến với IT Blog</title>
    </head>
    <body style="margin: 0; padding: 0; background-color: #f1f5f9; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
        <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #f1f5f9; padding: 30px 10px;">
            <tr>
                <td align="center">
                    <table width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width: 600px; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1); border: 1px solid #e2e8f0;">
                        <!-- Header Banner -->
                        <tr>
                            <td style="background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%); padding: 35px 30px; text-align: center;">
                                <div style="display: inline-block; background-color: #ffffff; color: #2563eb; width: 44px; height: 44px; line-height: 44px; font-weight: 900; font-size: 20px; border-radius: 12px; margin-bottom: 12px;">IT</div>
                                <h1 style="margin: 0; color: #ffffff; font-size: 24px; font-weight: 800; letter-spacing: -0.5px;">Chào mừng bạn đến với IT Blog!</h1>
                                <p style="margin: 6px 0 0 0; color: #bfdbfe; font-size: 14px;">Cộng đồng chia sẻ kiến thức công nghệ và lập trình chuyên sâu</p>
                            </td>
                        </tr>

                        <!-- Body Content -->
                        <tr>
                            <td style="padding: 35px 30px;">
                                <p style="font-size: 16px; color: #1e293b; margin: 0 0 16px 0;">Xin chào <strong>{safe_name}</strong>,</p>
                                <p style="font-size: 15px; color: #475569; line-height: 1.6; margin: 0 0 20px 0;">
                                    Tài khoản của bạn đã được kích hoạt thành công! Chúng tôi rất vui mừng được chào đón bạn trở thành một phần của cộng đồng lập trình viên IT Blog.
                                </p>

                                <!-- Highlights Box -->
                                <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 20px; margin-bottom: 25px;">
                                    <h3 style="margin: 0 0 12px 0; font-size: 14px; text-transform: uppercase; letter-spacing: 0.5px; color: #2563eb;">Những điều bạn có thể làm ngay:</h3>
                                    <ul style="margin: 0; padding-left: 20px; color: #334155; font-size: 14px; line-height: 1.7;">
                                        <li>Khám phá các chuỗi bài viết kỹ thuật (Series) chuyên sâu từ các Senior Dev.</li>
                                        <li>Sử dụng trợ lý AI giải thích code, tóm tắt bài viết và tối ưu kiến trúc.</li>
                                        <li>Viết và xuất bản bài chia sẻ kỹ thuật đầu tiên của bạn.</li>
                                        <li>Tham gia các Lộ trình học (Roadmaps) và Khóa học (Courses) bài bản.</li>
                                    </ul>
                                </div>

                                <!-- Action Button -->
                                <table width="100%" border="0" cellspacing="0" cellpadding="0" style="margin: 30px 0 20px 0;">
                                    <tr>
                                        <td align="center">
                                            <a href="{frontend_url}" style="background-color: #2563eb; color: #ffffff; padding: 14px 32px; text-decoration: none; border-radius: 10px; font-weight: 700; font-size: 15px; display: inline-block; box-shadow: 0 4px 6px -1px rgba(37, 99, 235, 0.25);">
                                                Khám phá IT Blog ngay 🚀
                                            </a>
                                        </td>
                                    </tr>
                                </table>

                                <p style="font-size: 13px; color: #64748b; line-height: 1.5; margin: 25px 0 0 0; text-align: center;">
                                    Nếu bạn cần trợ giúp, đừng ngần ngại gửi phản hồi qua hệ thống hoặc trả lời email này.
                                </p>
                            </td>
                        </tr>

                        <!-- Footer -->
                        <tr>
                            <td style="background-color: #f8fafc; border-top: 1px solid #e2e8f0; padding: 20px 30px; text-align: center;">
                                <p style="margin: 0; font-size: 12px; color: #94a3b8;">© 2026 IT Blog. All rights reserved.</p>
                            </td>
                        </tr>
                    </table>
                </td>
            </tr>
        </table>
    </body>
    </html>
    """
    return send_smtp_email(to_email, subject, html_content)


def send_verification_email(to_email: str, user_name: str, raw_token: str) -> bool:
    """
    Gửi email kích hoạt/xác thực tài khoản kèm token bảo mật.
    """
    frontend_url = settings.FRONTEND_URL.rstrip("/")
    verify_url = f"{frontend_url}/login?verify_token={raw_token}"
    subject = "Xác thực địa chỉ Email của bạn - IT Blog"

    safe_name = html.escape(user_name or "")
    html_content = f"""
    <!DOCTYPE html>
    <html lang="vi">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Xác thực địa chỉ Email</title>
    </head>
    <body style="margin: 0; padding: 0; background-color: #f1f5f9; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
        <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #f1f5f9; padding: 30px 10px;">
            <tr>
                <td align="center">
                    <table width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width: 580px; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1); border: 1px solid #e2e8f0;">
                        <tr>
                            <td style="background-color: #0f172a; padding: 30px; text-align: center;">
                                <div style="display: inline-block; background-color: #2563eb; color: #ffffff; width: 44px; height: 44px; line-height: 44px; font-weight: 900; font-size: 20px; border-radius: 12px; margin-bottom: 8px;">IT</div>
                                <h1 style="margin: 0; color: #ffffff; font-size: 20px; font-weight: 700;">Xác thực tài khoản IT Blog</h1>
                            </td>
                        </tr>
                        <tr>
                            <td style="padding: 35px 30px;">
                                <p style="font-size: 15px; color: #1e293b; margin: 0 0 16px 0;">Xin chào <strong>{user_name}</strong>,</p>
                                <p style="font-size: 14px; color: #475569; line-height: 1.6; margin: 0 0 20px 0;">
                                    Cảm ơn bạn đã đăng ký tài khoản tại <strong>IT Blog</strong>. Vui lòng bấm vào nút bên dưới để hoàn tất xác thực email và kích hoạt tài khoản của bạn:
                                </p>

                                <table width="100%" border="0" cellspacing="0" cellpadding="0" style="margin: 30px 0 25px 0;">
                                    <tr>
                                        <td align="center">
                                            <a href="{verify_url}" style="background-color: #10b981; color: #ffffff; padding: 14px 32px; text-decoration: none; border-radius: 10px; font-weight: 700; font-size: 15px; display: inline-block; box-shadow: 0 4px 6px -1px rgba(16, 185, 129, 0.25);">
                                                Kích hoạt tài khoản ngay ✓
                                            </a>
                                        </td>
                                    </tr>
                                </table>

                                <div style="background-color: #f8fafc; border: 1px dashed #cbd5e1; border-radius: 8px; padding: 12px 16px; margin-top: 20px; word-break: break-all;">
                                    <p style="margin: 0 0 6px 0; font-size: 12px; color: #64748b; font-weight: 600;">Hoặc copy đường liên kết sau vào trình duyệt:</p>
                                    <a href="{verify_url}" style="font-size: 12px; color: #2563eb; text-decoration: underline;">{verify_url}</a>
                                </div>

                                <p style="font-size: 12px; color: #94a3b8; line-height: 1.5; margin: 25px 0 0 0; text-align: center;">
                                    Liên kết này có hiệu lực trong vòng 24 giờ. Nếu bạn không yêu cầu đăng ký này, vui lòng bỏ qua thư này.
                                </p>
                            </td>
                        </tr>
                    </table>
                </td>
            </tr>
        </table>
    </body>
    </html>
    """
    return send_smtp_email(to_email, subject, html_content)


def send_reset_password_otp_email(to_email: str, user_name: str, otp_code: str) -> bool:
    """
    Gửi mã OTP 6 số để đặt lại mật khẩu (hết hạn sau 10 phút).
    """
    subject = f"[{otp_code}] Mã OTP khôi phục mật khẩu IT Blog"

    safe_name = html.escape(user_name or "")
    html_content = f"""
    <!DOCTYPE html>
    <html lang="vi">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Mã OTP Khôi phục mật khẩu</title>
    </head>
    <body style="margin: 0; padding: 0; background-color: #f1f5f9; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
        <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #f1f5f9; padding: 30px 10px;">
            <tr>
                <td align="center">
                    <table width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width: 540px; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1); border: 1px solid #e2e8f0;">
                        <tr>
                            <td style="background-color: #dc2626; padding: 25px 30px; text-align: center;">
                                <h1 style="margin: 0; color: #ffffff; font-size: 20px; font-weight: 700;">Yêu cầu đặt lại mật khẩu 🔐</h1>
                            </td>
                        </tr>
                        <tr>
                            <td style="padding: 30px;">
                                <p style="font-size: 15px; color: #1e293b; margin: 0 0 14px 0;">Xin chào <strong>{user_name}</strong>,</p>
                                <p style="font-size: 14px; color: #475569; line-height: 1.6; margin: 0 0 20px 0;">
                                    Chúng tôi nhận được yêu cầu khôi phục mật khẩu cho tài khoản IT Blog liên kết với email này. Dưới đây là mã xác thực OTP của bạn:
                                </p>

                                <!-- OTP Box -->
                                <div style="background-color: #f8fafc; border: 2px dashed #dc2626; border-radius: 12px; padding: 20px; text-align: center; margin: 25px 0;">
                                    <span style="font-family: 'Courier New', Courier, monospace; font-size: 36px; font-weight: 800; letter-spacing: 10px; color: #dc2626; display: inline-block;">
                                        {otp_code}
                                    </span>
                                    <p style="margin: 10px 0 0 0; font-size: 13px; color: #dc2626; font-weight: 600;">
                                        ⏱️ Mã OTP có hiệu lực trong vòng 10 PHÚT
                                    </p>
                                </div>

                                <div style="background-color: #fef2f2; border-left: 4px solid #ef4444; padding: 12px 16px; margin-bottom: 20px; border-radius: 0 8px 8px 0;">
                                    <p style="margin: 0; font-size: 13px; color: #991b1b; line-height: 1.5;">
                                        ⚠️ <strong>Lưu ý bảo mật:</strong> Tuyệt đối không cung cấp mã OTP này cho bất kỳ ai, kể cả nhân viên quản trị IT Blog.
                                    </p>
                                </div>

                                <p style="font-size: 12px; color: #94a3b8; line-height: 1.5; margin: 20px 0 0 0; text-align: center;">
                                    Nếu bạn không yêu cầu đổi mật khẩu, vui lòng bỏ qua email này. Mật khẩu hiện tại của bạn vẫn được an toàn.
                                </p>
                            </td>
                        </tr>
                    </table>
                </td>
            </tr>
        </table>
    </body>
    </html>
    """
    return send_smtp_email(to_email, subject, html_content)
