from sqlalchemy import DateTime, Float, Integer, String
from sqlalchemy.sql import func
from sqlalchemy.orm import Mapped, mapped_column

from backend.db.base import Base


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    username: Mapped[str] = mapped_column(String(50), unique=True, index=True, nullable=False)
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True, nullable=False)
    passwordhash: Mapped[str] = mapped_column(String(255), nullable=False)
    avatarurl: Mapped[str | None] = mapped_column(String(1024), nullable=True)
    rating: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    createdat: Mapped["DateTime"] = mapped_column(DateTime(timezone=True), server_default=func.now(), nullable=False)
