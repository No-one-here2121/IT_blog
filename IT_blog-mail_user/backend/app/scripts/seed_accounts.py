from app.core.config import settings
from app.core.database import SessionLocal
from app.core.security import get_password_hash
from app.models.user import Role, User


def ensure_role(db, name: str, description: str) -> Role:
    role = db.query(Role).filter(Role.name == name).first()
    if not role:
        role = Role(name=name, description=description)
        db.add(role)
        db.flush()
    return role


def ensure_user(db, *, email: str, username: str, name: str, password: str, roles: list[Role], is_superuser: bool) -> User:
    if not password:
        raise ValueError(f"Password is required for {email}.")

    user = db.query(User).filter(User.email == email).first()
    username_owner = db.query(User).filter(User.username == username).first()
    if username_owner and username_owner.id != (user.id if user else None):
        raise ValueError(f"Username '{username}' is already used by another account.")

    if not user:
        user = User(
            email=email,
            username=username,
            name=name,
            hashed_password=get_password_hash(password),
            is_active=True,
            is_superuser=is_superuser,
        )
        db.add(user)
        db.flush()

    user.is_active = True
    user.is_superuser = is_superuser
    for role in roles:
        if role not in user.roles:
            user.roles.append(role)
    return user


def seed_accounts() -> None:
    db = SessionLocal()
    try:
        admin_role = ensure_role(db, "admin", "Quản trị viên toàn quyền hệ thống")
        author_role = ensure_role(db, "author", "Tác giả viết bài trên nền tảng")
        user_role = ensure_role(db, "user", "Thành viên cộng đồng đọc & tương tác")

        ensure_user(
            db,
            email=settings.FIRST_SUPERUSER_EMAIL,
            username=settings.FIRST_SUPERUSER_USERNAME,
            name="Quản Trị Viên IT Blog",
            password=settings.FIRST_SUPERUSER_PASSWORD,
            roles=[admin_role, author_role],
            is_superuser=True,
        )
        ensure_user(
            db,
            email=settings.DEFAULT_USER_EMAIL,
            username=settings.DEFAULT_USER_USERNAME,
            name=settings.DEFAULT_USER_NAME,
            password=settings.DEFAULT_USER_PASSWORD,
            roles=[user_role, author_role],
            is_superuser=False,
        )
        db.commit()
        print(f"Seeded accounts: {settings.FIRST_SUPERUSER_EMAIL}, {settings.DEFAULT_USER_EMAIL}")
    except Exception:
        db.rollback()
        raise
    finally:
        db.close()


if __name__ == "__main__":
    seed_accounts()
