from __future__ import annotations

from datetime import datetime
from typing import Optional

from fastapi import HTTPException
from sqlalchemy import and_, or_, func
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from backend.models.user import User
from backend.models.dialog import Dialog
from backend.models.message import Message


def _pair(a: int, b: int) -> tuple[int, int]:
    return (a, b) if a < b else (b, a)


def get_or_create_dialog(db: Session, user_a_id: int, user_b_id: int) -> Dialog:
    if user_a_id == user_b_id:
        raise HTTPException(status_code=400, detail="Cannot create dialog with yourself")

    u1, u2 = _pair(user_a_id, user_b_id)

    dialog = db.query(Dialog).filter(Dialog.user1id == u1, Dialog.user2id == u2).first()
    if dialog:
        return dialog

    dialog = Dialog(user1id=u1, user2id=u2)
    db.add(dialog)

    try:
        db.commit()
    except IntegrityError:
        # если пара уже создалась конкурентно — перечитываем
        db.rollback()
        dialog = db.query(Dialog).filter(Dialog.user1id == u1, Dialog.user2id == u2).first()
        if dialog:
            return dialog
        raise

    db.refresh(dialog)
    return dialog


def send_message(db: Session, sender_id: int, recipient_id: int, content: str) -> Message:
    content = (content or "").strip()
    if not content:
        raise HTTPException(status_code=422, detail="Message content is empty")

    recipient = db.query(User).filter(User.id == recipient_id).first()
    if not recipient:
        raise HTTPException(status_code=404, detail="Recipient not found")

    dialog = get_or_create_dialog(db, sender_id, recipient_id)

    msg = Message(
        dialogid=dialog.id,
        senderid=sender_id,
        recipientid=recipient_id,
        content=content,
    )
    db.add(msg)
    db.commit()
    db.refresh(msg)
    return msg


def mark_dialog_read(db: Session, dialog_id: int, user_id: int) -> int:
    now = datetime.utcnow()
    updated = (
        db.query(Message)
        .filter(
            Message.dialogid == dialog_id,
            Message.recipientid == user_id,
            Message.readat.is_(None),
        )
        .update({"readat": now}, synchronize_session=False)
    )
    db.commit()
    return int(updated)
