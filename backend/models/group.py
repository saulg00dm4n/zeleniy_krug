from sqlalchemy import DateTime, ForeignKey, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.sql import func

from backend.db.base import Base


class Group(Base):
    __tablename__ = "groups"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)

    userid: Mapped[int] = mapped_column(ForeignKey("users.id"), nullable=False, index=True)  # владелец/создатель

    name: Mapped[str] = mapped_column(String(120), nullable=False, unique=True, index=True)

    status: Mapped[str] = mapped_column(String(32), default="active", nullable=False)
    createdat: Mapped["DateTime"] = mapped_column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    owner = relationship("User", backref="groups")
    posts = relationship("Post", back_populates="group", cascade="all, delete-orphan")
