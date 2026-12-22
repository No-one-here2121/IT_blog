from typing import Optional
import re
import secrets
import hashlib
import threading
from urllib.parse import urlencode
from datetime import datetime, timezone, timedelta
from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks, Request
from fastapi.responses import RedirectResponse
from sqlalchemy.orm import Session
from sqlalchemy import or_
from app.core.database import get_db
from app.core.security import (
    verify_password,
    get_password_hash,
    create_access_token,
    create_refresh_token,
    create_reset_token,
    decode_token
)
from app.core.config import settings
from app.models.user import User, Role
from app.schemas.user import (
    UserRegister,
    UserLogin,
    UserResponse,
    TokenResponse,
    TokenRefresh,
    PasswordChangeRequest,
    ForgotPasswordRequest,
    ResetPasswordRequest,
    VerifyEmailRequest,
    MessageResponse,
    OAuthLoginRequest,
    OAuthAuthorizeResponse
)
from app.services.email_service import (
    send_welcome_email,
    send_verification_email,
    send_reset_password_otp_email
)
from app.api.deps import get_current_active_user


router = APIRouter(prefix="/auth", tags=["Authentication"])

_REVOKED_TOKENS_LOCK = threading.Lock()
_REVOKED_REFRESH_TOKENS: set[str] = set()
_OTP_ATTEMPTS: dict[str, int] = {}


def _to_aware_utc(dt: Optional[datetime]) -> Optional[datetime]:
    if dt is None:
        return None
    if dt.tzinfo is None:
        return dt.replace(tzinfo=timezone.utc)
    return dt


def _token_digest(token: str) -> str:
    return hashlib.sha256(token.encode("utf-8")).hexdigest()


@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
def register(
    user_in: UserRegister,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db)
):
    """
    Register a new user account with email, username, full name and password.
    Generates a secure SHA-256 verification token and sends verification email via Gmail SMTP.
    """
    # Check if email exists
    existing_email = db.query(User).filter(User.email == user_in.email.lower()).first()
    if existing_email:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email này đã được đăng ký trong hệ thống."
        )

    clean_username = user_in.username.lower().strip()
    if len(clean_username) < 3:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Tên người dùng (username) phải có ít nhất 3 ký tự."
        )

    if not re.match(r"^[a-zA-Z0-9_.-]+$", clean_username):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Tên người dùng chỉ được chứa chữ cái, số, dấu gạch dưới, gạch ngang và dấu chấm."
        )

    clean_password = user_in.password.strip() if user_in.password else ""
    if len(clean_password) < 6:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Mật khẩu phải có ít nhất 6 ký tự."
        )

    clean_name = user_in.name.strip() if user_in.name else ""
    if not clean_name:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Họ và tên không được để trống."
        )

    # Check if username exists
    existing_username = db.query(User).filter(User.username == clean_username).first()
    if existing_username:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Tên người dùng (username) này đã tồn tại, vui lòng chọn tên khác."
        )

    # 1. Sinh chuỗi token ngẫu nhiên bảo mật cao và mã hóa SHA-256 để lưu DB
    raw_token = secrets.token_urlsafe(32)
    token_hash = hashlib.sha256(raw_token.encode("utf-8")).hexdigest()
    expires_at = datetime.now(timezone.utc) + timedelta(hours=settings.EMAIL_VERIFY_TOKEN_EXPIRE_HOURS)

    # Create new user (mới đăng ký để is_active=False, chờ xác thực email)
    new_user = User(
        email=user_in.email.lower().strip(),
        username=clean_username,
        name=clean_name,
        hashed_password=get_password_hash(clean_password),
        avatar=f"https://api.dicebear.com/7.x/bottts/svg?seed={user_in.username}",
        is_active=False,
        is_verified=False,
        verification_token=token_hash,
        verification_token_expires_at=expires_at
    )

    # Assign default 'user' role (create if not yet seeded in fresh DB)
    default_role = db.query(Role).filter(Role.name == "user").first()
    if not default_role:
        default_role = Role(name="user", description="Thành viên tiêu chuẩn")
        db.add(default_role)
        db.flush()
    new_user.roles.append(default_role)

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    # 2. Gửi email kích hoạt tài khoản qua Gmail SMTP trong background task
    background_tasks.add_task(send_verification_email, new_user.email, new_user.name, raw_token)

    return TokenResponse(
        access_token=None,
        refresh_token=None,
        user=UserResponse.model_validate(new_user),
        pending_approval=False,
        message="Đăng ký tài khoản thành công! Chúng tôi đã gửi email kích hoạt đến hộp thư của bạn. Vui lòng bấm vào liên kết trong email để kích hoạt tài khoản."
    )


@router.post("/login", response_model=TokenResponse)
def login(login_in: UserLogin, db: Session = Depends(get_db)):
    """
    Authenticate user with username or email and password.
    Returns Access and Refresh JWT tokens.
    """
    identifier = login_in.identifier.lower().strip() if login_in.identifier else ""
    if not identifier:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Tên đăng nhập hoặc email không được để trống."
        )

    clean_password = login_in.password.strip() if login_in.password else ""
    if not clean_password:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Mật khẩu không được để trống."
        )

    user = db.query(User).filter(
        or_(User.email == identifier, User.username == identifier)
    ).first()

    if not user or not verify_password(clean_password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Tên đăng nhập hoặc mật khẩu không chính xác."
        )

    if not user.is_active:
        if not getattr(user, "is_verified", False):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Tài khoản của bạn chưa được kích hoạt qua email. Vui lòng kiểm tra hộp thư (hoặc mục Spam) để bấm liên kết xác thực tài khoản!"
            )
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Tài khoản của bạn đã bị khóa hoặc tạm ngưng hoạt động. Vui lòng liên hệ Quản trị viên để được hỗ trợ!"
        )

    access_token = create_access_token(subject=user.id)
    refresh_token = create_refresh_token(subject=user.id)

    return TokenResponse(
        access_token=access_token,
        refresh_token=refresh_token,
        user=UserResponse.model_validate(user)
    )


@router.post("/refresh", response_model=TokenResponse)
def refresh_token(token_in: TokenRefresh, db: Session = Depends(get_db)):
    """
    Exchange a valid Refresh Token for a new pair of Access and Refresh Tokens.
    Rotates and revokes the used Refresh Token to prevent replay attacks.
    """
    digest = _token_digest(token_in.refresh_token)
    with _REVOKED_TOKENS_LOCK:
        if digest in _REVOKED_REFRESH_TOKENS:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Refresh token đã được sử dụng hoặc bị thu hồi."
            )

    payload = decode_token(token_in.refresh_token)
    if not payload or payload.get("type") != "refresh":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Refresh token không hợp lệ hoặc đã hết hạn."
        )

    user_id = payload.get("sub")
    try:
        user_id_int = int(user_id)
    except (ValueError, TypeError):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Refresh token không hợp lệ hoặc đã hết hạn."
        )

    user = db.query(User).filter(User.id == user_id_int).first()
    if not user or not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Người dùng không tồn tại hoặc đã bị khóa."
        )

    with _REVOKED_TOKENS_LOCK:
        _REVOKED_REFRESH_TOKENS.add(digest)

    new_access_token = create_access_token(subject=user.id)
    new_refresh_token = create_refresh_token(subject=user.id)

    return TokenResponse(
        access_token=new_access_token,
        refresh_token=new_refresh_token,
        user=UserResponse.model_validate(user)
    )


@router.post("/logout", response_model=MessageResponse)
def logout(token_in: Optional[TokenRefresh] = None):
    """Revoke refresh token on logout."""
    if token_in and token_in.refresh_token:
        with _REVOKED_TOKENS_LOCK:
            _REVOKED_REFRESH_TOKENS.add(_token_digest(token_in.refresh_token))
    return MessageResponse(message="Đăng xuất thành công.")


@router.get("/me", response_model=UserResponse)
def get_current_user_profile(current_user: User = Depends(get_current_active_user)):
    """
    Get profile information of currently authenticated user.
    """
    return UserResponse.model_validate(current_user)


@router.post("/change-password", response_model=MessageResponse)
def change_password(
    data: PasswordChangeRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Change current user password with old password verification.
    """
    if not verify_password(data.old_password, current_user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Mật khẩu hiện tại không chính xác."
        )

    clean_new_pass = data.new_password.strip() if data.new_password else ""
    if len(clean_new_pass) < 6:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Mật khẩu mới phải có ít nhất 6 ký tự."
        )

    if data.old_password == clean_new_pass:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Mật khẩu mới không được trùng với mật khẩu hiện tại."
        )

    current_user.hashed_password = get_password_hash(clean_new_pass)
    db.commit()
    return MessageResponse(message="Đổi mật khẩu thành công.")


@router.get("/verify-email")
def verify_email_get(
    token: str,
    request: Request,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db)
):
    """
    Kích hoạt tài khoản khi người dùng bấm vào đường liên kết trong email.
    Sử dụng hàm băm SHA-256 để đối chiếu token bảo mật.
    Sau khi kích hoạt thành công, tự động kích hoạt gửi Welcome Email!
    """
    # Chỉ chấp nhận host nằm trong whitelist FRONTEND_URL / CORS_ORIGINS (chống Host Header Injection)
    allowed_origins = {settings.FRONTEND_URL.rstrip("/")}
    allowed_origins.update(origin.rstrip("/") for origin in settings.CORS_ORIGINS)
    host = request.headers.get("x-forwarded-host") or request.headers.get("host") or ""
    proto = request.headers.get("x-forwarded-proto") or request.url.scheme
    candidate_base = f"{proto}://{host}".rstrip("/") if host else ""
    frontend_base = candidate_base if candidate_base in allowed_origins else settings.FRONTEND_URL.rstrip("/")

    is_json_request = "application/json" in request.headers.get("accept", "").lower()

    clean_token = token.strip() if token else ""
    if not clean_token:
        if is_json_request:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Mã xác thực không hợp lệ.")
        return RedirectResponse(url=f"{frontend_base}/login?verify_error=invalid", status_code=302)

    token_hash = hashlib.sha256(clean_token.encode("utf-8")).hexdigest()
    user = db.query(User).filter(User.verification_token == token_hash).first()

    if not user:
        if is_json_request:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Mã xác thực không hợp lệ hoặc tài khoản đã được kích hoạt trước đó."
            )
        return RedirectResponse(url=f"{frontend_base}/login?verify_error=invalid", status_code=302)

    now = datetime.now(timezone.utc)
    expires_at = _to_aware_utc(user.verification_token_expires_at)
    if expires_at and expires_at < now:
        if is_json_request:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Mã xác thực đã hết hạn. Vui lòng yêu cầu gửi lại email kích hoạt mới."
            )
        return RedirectResponse(url=f"{frontend_base}/login?verify_error=expired", status_code=302)

    user.is_verified = True
    user.is_active = True
    user.verification_token = None
    user.verification_token_expires_at = None
    db.commit()

    # 🚀 Gửi Welcome Email chào mừng thành viên mới
    background_tasks.add_task(send_welcome_email, user.email, user.name)

    if is_json_request:
        return {"message": "Xác thực tài khoản thành công! Bạn có thể đăng nhập ngay bây giờ. 🎉", "success": True}

    return RedirectResponse(url=f"{frontend_base}/login?verified=1", status_code=302)


@router.post("/verify-email", response_model=MessageResponse)
def verify_email_post(
    data: VerifyEmailRequest,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db)
):
    """
    API xác thực email nhận token dạng POST.
    """
    clean_token = data.token.strip() if data.token else ""
    if not clean_token:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Mã xác thực không hợp lệ.")

    token_hash = hashlib.sha256(clean_token.encode("utf-8")).hexdigest()
    user = db.query(User).filter(User.verification_token == token_hash).first()

    if not user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Mã xác thực không hợp lệ hoặc tài khoản đã được kích hoạt trước đó."
        )

    now = datetime.now(timezone.utc)
    expires_at = _to_aware_utc(user.verification_token_expires_at)
    if expires_at and expires_at < now:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Mã xác thực đã hết hạn. Vui lòng yêu cầu gửi lại email kích hoạt mới."
        )

    user.is_verified = True
    user.is_active = True
    user.verification_token = None
    user.verification_token_expires_at = None
    db.commit()

    # 🚀 Gửi Welcome Email chào mừng thành viên mới
    background_tasks.add_task(send_welcome_email, user.email, user.name)

    return MessageResponse(message="Xác thực tài khoản thành công! Bạn có thể đăng nhập ngay bây giờ. 🎉")


@router.post("/resend-verification", response_model=MessageResponse)
def resend_verification(
    data: ForgotPasswordRequest,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db)
):
    """
    Gửi lại email kích hoạt với mã token SHA-256 mới.
    """
    clean_email = data.email.lower().strip()
    user = db.query(User).filter(User.email == clean_email).first()
    if not user or user.is_verified:
        return MessageResponse(
            message="Nếu tài khoản tồn tại và chưa kích hoạt, email xác thực mới đã được gửi."
        )

    raw_token = secrets.token_urlsafe(32)
    user.verification_token = hashlib.sha256(raw_token.encode("utf-8")).hexdigest()
    user.verification_token_expires_at = datetime.now(timezone.utc) + timedelta(hours=settings.EMAIL_VERIFY_TOKEN_EXPIRE_HOURS)
    db.commit()

    background_tasks.add_task(send_verification_email, user.email, user.name, raw_token)
    return MessageResponse(message="Đã gửi lại liên kết kích hoạt đến email của bạn.")


@router.post("/forgot-password", response_model=MessageResponse)
def forgot_password(
    data: ForgotPasswordRequest,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db)
):
    """
    Yêu cầu mã OTP khôi phục mật khẩu.
    Tạo mã OTP ngẫu nhiên 6 chữ số và gửi qua Gmail SMTP, hết hạn sau 10 phút.
    """
    clean_email = data.email.lower().strip()
    user = db.query(User).filter(User.email == clean_email).first()
    if not user:
        # Tránh lộ thông tin email (enumeration protection)
        return MessageResponse(
            message="Nếu email tồn tại trong hệ thống, mã OTP khôi phục mật khẩu (hiệu lực 10 phút) đã được gửi.",
            reset_token=None
        )

    # Sinh mã OTP ngẫu nhiên 6 chữ số (100000 - 999999)
    otp_code = f"{secrets.randbelow(900000) + 100000}"
    expires_at = datetime.now(timezone.utc) + timedelta(minutes=settings.EMAIL_RESET_TOKEN_EXPIRE_MINUTES)

    user.reset_otp = otp_code
    user.reset_otp_expires_at = expires_at
    db.commit()

    # 🚀 Gửi mã OTP qua Gmail SMTP trong background task
    background_tasks.add_task(send_reset_password_otp_email, user.email, user.name, otp_code)

    return MessageResponse(
        message="Mã OTP khôi phục mật khẩu gồm 6 chữ số đã được gửi tới email của bạn (có hiệu lực trong vòng 10 phút).",
        reset_token=None
    )


@router.post("/reset-password", response_model=MessageResponse)
def reset_password(
    data: ResetPasswordRequest,
    db: Session = Depends(get_db)
):
    """
    Đặt lại mật khẩu bằng mã OTP 6 chữ số (hết hạn sau 10 phút) hoặc Token JWT hợp lệ.
    """
    clean_token = data.token.strip() if data.token else ""
    if not clean_token:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Vui lòng cung cấp mã OTP hoặc Token xác nhận."
        )

    clean_new_pass = data.new_password.strip() if data.new_password else ""
    if len(clean_new_pass) < 6:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Mật khẩu mới phải có ít nhất 6 ký tự."
        )

    now = datetime.now(timezone.utc)
    user = None

    # 1. Kiểm tra xác thực bằng mã OTP 6 chữ số (bắt buộc kèm email để tránh dò chéo)
    if data.email:
        attempt_key = data.email.lower().strip()
        user = db.query(User).filter(User.email == attempt_key).first()
    elif len(clean_token) <= 12:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Vui lòng cung cấp email cùng mã OTP khôi phục mật khẩu."
        )

    if user and user.reset_otp and secrets.compare_digest(user.reset_otp, clean_token):
        # Kiểm tra thời hạn 10 phút của OTP (hỗ trợ cả SQLite naive và Postgres aware)
        expires_at = _to_aware_utc(user.reset_otp_expires_at)
        if not expires_at or expires_at < now:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Mã OTP khôi phục mật khẩu đã hết hạn (quá 10 phút). Vui lòng yêu cầu mã OTP mới."
            )

        _OTP_ATTEMPTS.pop(attempt_key, None)
        user.hashed_password = get_password_hash(clean_new_pass)
        user.reset_otp = None
        user.reset_otp_expires_at = None
        db.commit()
        return MessageResponse(message="Đặt lại mật khẩu thành công! Bạn có thể đăng nhập bằng mật khẩu mới ngay.")

    if user and user.reset_otp:
        attempts = _OTP_ATTEMPTS.get(attempt_key, 0) + 1
        _OTP_ATTEMPTS[attempt_key] = attempts
        if attempts >= 5:
            user.reset_otp = None
            user.reset_otp_expires_at = None
            db.commit()
            _OTP_ATTEMPTS.pop(attempt_key, None)
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail="Bạn đã nhập sai OTP quá 5 lần. Mã OTP đã bị hủy, vui lòng yêu cầu mã mới."
            )

    # 2. Hỗ trợ fallback nếu gửi JWT reset token hợp lệ
    payload = decode_token(clean_token)
    if payload and payload.get("type") == "reset_password":
        user_id = payload.get("sub")
        try:
            user_id_int = int(user_id)
            jwt_user = db.query(User).filter(User.id == user_id_int).first()
            if jwt_user:
                jwt_user.hashed_password = get_password_hash(clean_new_pass)
                jwt_user.reset_otp = None
                jwt_user.reset_otp_expires_at = None
                db.commit()
                return MessageResponse(message="Đặt lại mật khẩu thành công! Bạn có thể đăng nhập bằng mật khẩu mới ngay.")
        except Exception:
            pass

    raise HTTPException(
        status_code=status.HTTP_400_BAD_REQUEST,
        detail="Mã OTP hoặc Token khôi phục không chính xác hoặc đã hết hạn (quá 10 phút)."
    )


@router.get("/oauth/{provider}/authorize", response_model=OAuthAuthorizeResponse)
def get_oauth_authorize_url(provider: str, redirect_uri: Optional[str] = None, state: Optional[str] = None):
    """
    Get the official OAuth authorization URL for Google, GitHub, or Facebook.
    """
    p = provider.lower().strip()
    cb_url = redirect_uri or f"{settings.FRONTEND_URL}/auth/callback"
    
    if p == "google":
        if not settings.GOOGLE_CLIENT_ID or not settings.GOOGLE_CLIENT_SECRET:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="Google OAuth chưa được cấu hình đầy đủ trên máy chủ."
            )
        client_id = settings.GOOGLE_CLIENT_ID
        callback_uri = redirect_uri or settings.GOOGLE_REDIRECT_URI
        auth_url = "https://accounts.google.com/o/oauth2/v2/auth?" + urlencode({
            "client_id": client_id,
            "redirect_uri": callback_uri,
            "response_type": "code",
            "scope": "openid email profile",
            "access_type": "offline",
            "prompt": "select_account",
            **({"state": state} if state else {})
        })
        return OAuthAuthorizeResponse(provider="google", authorize_url=auth_url, is_configured=True, client_id=settings.GOOGLE_CLIENT_ID)

    else:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Nhà cung cấp OAuth không được hỗ trợ. Chỉ hỗ trợ Google."
        )


@router.post("/oauth/{provider}", response_model=TokenResponse)
def oauth_login_or_register(
    provider: str,
    payload: OAuthLoginRequest,
    db: Session = Depends(get_db)
):
    """
    Authenticates or automatically registers a user using a verified Google access or ID token.
    """
    import secrets
    import httpx

    p = provider.lower().strip()
    if p != "google":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Nhà cung cấp OAuth không hợp lệ. Chỉ hỗ trợ Google."
        )

    if not payload.token or len(payload.token.split(".")) != 3:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cần Google ID token hợp lệ để đăng nhập."
        )

    try:
        with httpx.Client(timeout=6.0) as client:
            resp = client.get(f"https://oauth2.googleapis.com/tokeninfo?id_token={payload.token}")
        if resp.status_code != 200:
            raise HTTPException(status_code=401, detail="Token Google không hợp lệ hoặc đã hết hạn.")
        data = resp.json()
    except httpx.RequestError as exc:
        raise HTTPException(status_code=502, detail="Không thể xác thực với Google lúc này.") from exc

    resolved_email = (data.get("email") or "").lower().strip()
    if data.get("aud") != settings.GOOGLE_CLIENT_ID:
        raise HTTPException(status_code=401, detail="Token Google không được cấp cho ứng dụng này.")
    if not resolved_email or not data.get("email_verified", False):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Google chưa xác minh địa chỉ email của tài khoản này."
        )
    resolved_name = data.get("name") or data.get("given_name") or resolved_email.split("@")[0]
    resolved_avatar = data.get("picture")

    # Look up the account only after Google verifies its identity.
    user = db.query(User).filter(User.email == resolved_email).first()

    if user:
        # Existing account: update avatar if missing
        if not user.avatar and resolved_avatar:
            user.avatar = resolved_avatar
        user.is_active = True
        db.commit()
        db.refresh(user)
    else:
        # New account: generate clean, unique username
        email_prefix = resolved_email.split("@")[0]
        clean_base_username = re.sub(r"[^a-zA-Z0-9_.-]", "", email_prefix).lower()
        if len(clean_base_username) < 3:
            clean_base_username = f"{p}_{clean_base_username}"

        unique_username = clean_base_username
        suffix_idx = 1
        while db.query(User).filter(User.username == unique_username).first():
            unique_username = f"{clean_base_username}_{suffix_idx}"
            suffix_idx += 1

        final_name = resolved_name or unique_username.replace("_", " ").title()
        final_avatar = resolved_avatar or f"https://api.dicebear.com/7.x/bottts/svg?seed={unique_username}"

        # Create new user in database with securely randomized password hash
        user = User(
            email=resolved_email,
            username=unique_username,
            name=final_name,
            hashed_password=get_password_hash(secrets.token_urlsafe(32)),
            avatar=final_avatar,
            is_active=True
        )

        # Assign standard 'user' role
        default_role = db.query(Role).filter(Role.name == "user").first()
        if not default_role:
            default_role = Role(name="user", description="Thành viên tiêu chuẩn")
            db.add(default_role)
            db.flush()
        user.roles.append(default_role)

        db.add(user)
        db.commit()
        db.refresh(user)

    # 4. Generate real JWT tokens
    access_token = create_access_token(subject=user.id)
    refresh_token = create_refresh_token(subject=user.id)

    return TokenResponse(
        access_token=access_token,
        refresh_token=refresh_token,
        user=UserResponse.model_validate(user)
    )
