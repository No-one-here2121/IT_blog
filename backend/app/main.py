import sys
if hasattr(sys.stdout, "reconfigure"):
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass

from typing import Optional
from contextlib import asynccontextmanager
from fastapi import FastAPI, status
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.core.database import engine
from app.models.base import Base
from app.api.v1 import api_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Initialize database tables on startup if not already created
    try:
        Base.metadata.create_all(bind=engine)
        # Ensure new email auth & verification columns exist in existing PostgreSQL table
        from sqlalchemy import inspect, text
        if engine.dialect.name == "postgresql":
            with engine.begin() as conn:
                conn.execute(text("ALTER TABLE users ADD COLUMN IF NOT EXISTS is_verified BOOLEAN DEFAULT FALSE;"))
                conn.execute(text("ALTER TABLE users ADD COLUMN IF NOT EXISTS verification_token VARCHAR(255);"))
                conn.execute(text("ALTER TABLE users ADD COLUMN IF NOT EXISTS verification_token_expires_at TIMESTAMPTZ;"))
                conn.execute(text("ALTER TABLE users ADD COLUMN IF NOT EXISTS reset_otp VARCHAR(100);"))
                conn.execute(text("ALTER TABLE users ADD COLUMN IF NOT EXISTS reset_otp_expires_at TIMESTAMPTZ;"))
                conn.execute(text("ALTER TABLE courses ADD COLUMN IF NOT EXISTS prerequisites TEXT DEFAULT '';"))
                conn.execute(text("ALTER TABLE courses ADD COLUMN IF NOT EXISTS learning_outcomes JSON DEFAULT '[]'::json;"))
                conn.execute(text("ALTER TABLE courses ADD COLUMN IF NOT EXISTS capstone_project TEXT;"))
                conn.execute(text("ALTER TABLE courses ADD COLUMN IF NOT EXISTS sources JSON DEFAULT '[]'::json;"))
                conn.execute(text("ALTER TABLE course_lessons ADD COLUMN IF NOT EXISTS learning_objectives JSON DEFAULT '[]'::json;"))
                conn.execute(text("ALTER TABLE course_lessons ADD COLUMN IF NOT EXISTS challenge TEXT;"))
                conn.execute(text("ALTER TABLE course_lessons ADD COLUMN IF NOT EXISTS tips TEXT;"))
        elif engine.dialect.name == "sqlite":
            columns_to_add = {
                "users": {
                    "is_verified": "BOOLEAN DEFAULT 0",
                    "verification_token": "VARCHAR(255)",
                    "verification_token_expires_at": "DATETIME",
                    "reset_otp": "VARCHAR(100)",
                    "reset_otp_expires_at": "DATETIME"
                },
                "courses": {
                    "prerequisites": "TEXT DEFAULT ''",
                    "learning_outcomes": "JSON DEFAULT '[]'",
                    "capstone_project": "TEXT",
                    "sources": "JSON DEFAULT '[]'"
                },
                "course_lessons": {
                    "learning_objectives": "JSON DEFAULT '[]'",
                    "challenge": "TEXT",
                    "tips": "TEXT"
                }
            }
            with engine.begin() as conn:
                inspector = inspect(conn)
                for table, columns in columns_to_add.items():
                    existing = {column["name"] for column in inspector.get_columns(table)}
                    for column_name, column_type in columns.items():
                        if column_name not in existing:
                            conn.execute(text(f"ALTER TABLE {table} ADD COLUMN {column_name} {column_type}"))
    except Exception as e:
        print(f"Warning: Database auto-init skipped or failed: {e}")
    yield


app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan
)

# Configure CORS for React frontend (support any localhost / 127.0.0.1 port like 5173, 5174, etc.)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_origin_regex=r"^https?://(localhost|127\.0\.0\.1)(:[0-9]+)?$",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure Rate Limiting Middleware (Section 16)
from app.core.rate_limiter import RateLimitMiddleware
app.add_middleware(RateLimitMiddleware, default_limit=200, auth_ai_limit=60, window_seconds=60)


import os
from fastapi.staticfiles import StaticFiles
from app.api.v1.seo import get_sitemap_xml, get_robots_txt, get_rss_feed

# Ensure uploads directory exists
UPLOAD_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "uploads"))
os.makedirs(UPLOAD_DIR, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")

# Register API v1 Router
app.include_router(api_router, prefix=settings.API_V1_STR)

# Root-level SEO routes for search crawlers
app.add_api_route("/sitemap.xml", get_sitemap_xml, methods=["GET"], include_in_schema=False)
app.add_api_route("/robots.txt", get_robots_txt, methods=["GET"], include_in_schema=False)
app.add_api_route("/rss.xml", get_rss_feed, methods=["GET"], include_in_schema=False)
app.add_api_route("/feed", get_rss_feed, methods=["GET"], include_in_schema=False)


@app.get("/health", tags=["Health"])
@app.get(f"{settings.API_V1_STR}/health", tags=["Health"])
def health_check():
    """Service healthcheck status endpoint."""
    return {
        "status": "healthy",
        "service": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "environment": "development"
    }





from fastapi import APIRouter, Depends, Query, Request
from fastapi.responses import HTMLResponse, RedirectResponse
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.config import settings
from app.core.security import create_access_token, create_refresh_token, get_password_hash
from app.models.user import User, Role
from app.schemas.user import UserResponse
import secrets
import httpx
import re
import json

oauth_callback_router = APIRouter(tags=["OAuth Callbacks"])

@oauth_callback_router.get("/auth/google/callback")
@oauth_callback_router.get("/api/v1/auth/google/callback")
@oauth_callback_router.get("/api/v1/auth/oauth/google/callback")
async def google_oauth_callback(
    code: Optional[str] = Query(None),
    error: Optional[str] = Query(None),
    state: Optional[str] = Query(None),
    db: Session = Depends(get_db)
):
    """
    Handles the Google OAuth redirect callback from accounts.google.com.
    Exchanges code for tokens, synchronizes user in DB, and directly redirects to frontend with JWT tokens.
    """
    allowed_frontends = {settings.FRONTEND_URL.rstrip("/")}
    allowed_frontends.update(origin.rstrip("/") for origin in settings.CORS_ORIGINS)
    target_frontend = state.rstrip("/") if state and state.rstrip("/") in allowed_frontends else settings.FRONTEND_URL.rstrip("/")

    if error or not code:
        from urllib.parse import quote
        err_msg = quote(error or "Authorization code was not provided.", safe="")
        return RedirectResponse(url=f"{target_frontend}/login?error={err_msg}", status_code=302)
    if not settings.GOOGLE_CLIENT_ID or not settings.GOOGLE_CLIENT_SECRET:
        return RedirectResponse(url=f"{target_frontend}/login?error=GoogleOAuthNotConfigured", status_code=302)

    # 1. Exchange authorization code with Google for tokens
    token_url = "https://oauth2.googleapis.com/token"
    token_data = {
        "client_id": settings.GOOGLE_CLIENT_ID,
        "client_secret": settings.GOOGLE_CLIENT_SECRET,
        "code": code,
        "grant_type": "authorization_code",
        "redirect_uri": settings.GOOGLE_REDIRECT_URI
    }

    resolved_email = None
    resolved_name = None
    resolved_avatar = None

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            resp = await client.post(token_url, data=token_data)
            if resp.status_code != 200:
                print(f"Google token exchange failed: {resp.status_code} {resp.text}")
                return RedirectResponse(url=f"{target_frontend}/login?error=GoogleTokenExchangeFailed", status_code=302)

            token_res = resp.json()
            access_tok = token_res.get("access_token")

            # 2. Fetch User Profile from Google
            userinfo_resp = await client.get(
                "https://www.googleapis.com/oauth2/v3/userinfo",
                headers={"Authorization": f"Bearer {access_tok}"}
            )
            if userinfo_resp.status_code == 200:
                userinfo = userinfo_resp.json()
                resolved_email = (userinfo.get("email") or "").lower().strip() if userinfo.get("email_verified") else None
                resolved_name = userinfo.get("name") or resolved_email.split("@")[0]
                resolved_avatar = userinfo.get("picture")

    except Exception as e:
        print(f"Google OAuth connection error: {e}")
        return RedirectResponse(url=f"{target_frontend}/login?error=GoogleConnectionError", status_code=302)

    if not resolved_email:
        return RedirectResponse(url=f"{target_frontend}/login?error=NoEmailFromGoogle", status_code=302)

    # 3. Synchronize User in Database (Auto register if new, or log in if existing)
    user = db.query(User).filter(User.email == resolved_email).first()
    if not user:
        clean_base = re.sub(r"[^a-zA-Z0-9_.-]", "", resolved_email.split("@")[0]).lower()
        if len(clean_base) < 3:
            clean_base = f"google_{clean_base}"
        unique_username = clean_base
        idx = 1
        while db.query(User).filter(User.username == unique_username).first():
            unique_username = f"{clean_base}_{idx}"
            idx += 1

        user = User(
            email=resolved_email,
            username=unique_username,
            name=resolved_name or unique_username,
            hashed_password=get_password_hash(secrets.token_urlsafe(32)),
            avatar=resolved_avatar or f"https://api.dicebear.com/7.x/bottts/svg?seed={unique_username}",
            is_active=True
        )
        default_role = db.query(Role).filter(Role.name == "user").first()
        if not default_role:
            default_role = Role(name="user", description="Thành viên tiêu chuẩn")
            db.add(default_role)
            db.flush()
        user.roles.append(default_role)
        db.add(user)
        db.commit()
        db.refresh(user)
    else:
        if not user.avatar and resolved_avatar:
            user.avatar = resolved_avatar
        user.is_active = True
        db.commit()
        db.refresh(user)

    # 4. Generate Real JWT Tokens
    jwt_access = create_access_token(subject=user.id)
    jwt_refresh = create_refresh_token(subject=user.id)

    # 5. Direct HTTP 302 Redirect to Frontend carrying JWT tokens in URL
    redirect_url = f"{target_frontend}/?auth_token={jwt_access}&refresh_token={jwt_refresh}&oauth_success=true"
    return RedirectResponse(url=redirect_url, status_code=302)


app.include_router(oauth_callback_router)


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
