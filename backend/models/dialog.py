from datetime import datetime
from sqlalchemy import Column, DateTime, ForeignKey, Integer, UniqueConstraint, Index
from backend.db.base import Base

class Dialog(Base):
    __tablename__ = "dialogs"

    id = Column(Integer, primary_key=True, index=True)

    user1id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    user2id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)

    createdat = Column(DateTime, nullable=False, default=datetime.utcnow, index=True)

    __table_args__ = (
        # гарантируем, что пара (user1id,user2id) уникальна
        UniqueConstraint("user1id", "user2id", name="uq_dialog_users"),
        Index("ix_dialog_users_pair", "user1id", "user2id"),
    )
