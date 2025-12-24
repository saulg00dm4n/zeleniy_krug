from datetime import datetime
from sqlalchemy import Column, Integer, Text, DateTime, ForeignKey, Index
from backend.db.base import Base

class Message(Base):
    __tablename__ = "messages"

    id = Column(Integer, primary_key=True, index=True)

    dialogid = Column(Integer, ForeignKey("dialogs.id"), nullable=False, index=True)

    senderid = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    recipientid = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)

    content = Column(Text, nullable=False)
    createdat = Column(DateTime, nullable=False, default=datetime.utcnow, index=True)
    readat = Column(DateTime, nullable=True, default=None, index=True)

    __table_args__ = (
        Index("ix_messages_dialog_created", "dialogid", "createdat", "id"),
    )
