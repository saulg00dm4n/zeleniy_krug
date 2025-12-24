from datetime import datetime, timedelta, timezone

from jose import jwt
from passlib.context import CryptContext

from backend.core.config import JWT_ALGORITHM, JWT_EXPIRE_MINUTES, JWT_SECRET_KEY

# Argon2 — без bcrypt-лимита 72 bytes
pwd_context = CryptContext(schemes=["argon2"], deprecated="auto")


def hash_password(password: str) -> str:
    if not isinstance(password, str):
        raise TypeError(f"password must be str, got {type(password)}")
    if len(password) < 8:
        raise ValueError("password too short")
    return pwd_context.hash(password)


def verify_password(password: str, passwordhash: str) -> bool:
    return pwd_context.verify(password, passwordhash)


def create_access_token(subject: str) -> str:
    expires = datetime.now(timezone.utc) + timedelta(minutes=JWT_EXPIRE_MINUTES)
    payload = {"sub": subject, "exp": expires}
    return jwt.encode(payload, JWT_SECRET_KEY, algorithm=JWT_ALGORITHM)
