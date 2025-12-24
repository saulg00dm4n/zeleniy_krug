from sqlalchemy import DateTime, ForeignKey, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.sql import func

from backend.db.base import Base


class Achievement(Base):
    __tablename__ = "achievements"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    authorid: Mapped[int] = mapped_column(ForeignKey("users.id"), nullable=False, index=True)

    achievementtype: Mapped[str] = mapped_column(String(64), nullable=False, index=True)

    unlockedat: Mapped["DateTime"] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )

    author = relationship("User", backref="achievements")
