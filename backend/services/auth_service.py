from sqlalchemy.orm import Session
from models.user import User
from core.security import hash_password, verify_password, create_access_token

def register_user(db: Session, full_name: str | None, email: str, password: str):
    existing = db.query(User).filter(User.email == email).first()
    if existing:
        raise ValueError("Email already registered")

    user = User(
        full_name=full_name,
        email=email,
        password_hash=hash_password(password),
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user

def login_user(db: Session, email: str, password: str):
    user = db.query(User).filter(User.email == email).first()
    if not user or not verify_password(password, user.password_hash):
        raise ValueError("Invalid credentials")

    token = create_access_token({"sub": str(user.id), "email": user.email})
    return token
