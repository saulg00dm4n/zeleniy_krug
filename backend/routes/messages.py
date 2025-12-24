from __future__ import annotations

from datetime import datetime
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field, ConfigDict
from sqlalchemy import or_, and_, func
from sqlalchemy.orm import Session

from backend.core.auth import get_current_user
from backend.db.session import get_db
from backend.models.user import User
from backend.models.dialog import Dialog
from backend.models.message import Message
from backend.services.message_service import get_or_create_dialog, send_message, mark_dialog_read


router = APIRouter(prefix="/messages", tags=["messages"])


class MessageCreate(BaseModel):
    recipientid: int
    content: str = Field(min_length=1, max_length=4000)


class MessageOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    dialogid: int
    senderid: int
    recipientid: int
    content: str
    createdat: datetime
    readat: Optional[datetime] = None


class DialogOut(BaseModel):
    dialogid: int
    other_user_id: int
    other_username: str
    last_message: MessageOut
    unread_count: int


@router.post("", response_model=MessageOut)
def api_send_message(
    payload: MessageCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if payload.recipientid == current_user.id:
        raise HTTPException(status_code=400, detail="Cannot message yourself")
    return send_message(db, current_user.id, payload.recipientid, payload.content)


@router.post("/dialogs/with/{user_id}")
def api_get_or_create_dialog_with_user(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    d = get_or_create_dialog(db, current_user.id, user_id)
    return {"dialogid": d.id}


@router.get("/dialogs", response_model=list[DialogOut])
def api_list_dialogs(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # диалоги, где участвует пользователь
    dialogs = (
        db.query(Dialog)
        .filter(or_(Dialog.user1id == current_user.id, Dialog.user2id == current_user.id))
        .order_by(Dialog.id.desc())
        .all()
    )
    if not dialogs:
        return []

    dialog_ids = [d.id for d in dialogs]

    # последнее сообщение по каждому диалогу (простым способом)
    last_messages = (
        db.query(Message)
        .filter(Message.dialogid.in_(dialog_ids))
        .order_by(Message.createdat.desc(), Message.id.desc())
        .all()
    )
    last_by_dialog: dict[int, Message] = {}
    for m in last_messages:
        if m.dialogid not in last_by_dialog:
            last_by_dialog[m.dialogid] = m

    # непрочитанные по каждому диалогу для current_user
    unread_rows = (
        db.query(Message.dialogid, func.count(Message.id))
        .filter(
            Message.dialogid.in_(dialog_ids),
            Message.recipientid == current_user.id,
            Message.readat.is_(None),
        )
        .group_by(Message.dialogid)
        .all()
    )
    unread_map = {dialogid: int(cnt) for dialogid, cnt in unread_rows}

    # подтянуть usernames собеседников
    other_ids = []
    for d in dialogs:
        other_ids.append(d.user2id if d.user1id == current_user.id else d.user1id)

    users = db.query(User).filter(User.id.in_(other_ids)).all()
    user_map = {u.id: u.username for u in users}

    result: list[dict] = []
    for d in dialogs:
        other_id = d.user2id if d.user1id == current_user.id else d.user1id
        last_msg = last_by_dialog.get(d.id)
        if not last_msg:
            continue
        result.append(
            {
                "dialogid": d.id,
                "other_user_id": other_id,
                "other_username": user_map.get(other_id, f"User {other_id}"),
                "last_message": last_msg,
                "unread_count": unread_map.get(d.id, 0),
            }
        )

    result.sort(key=lambda x: (x["last_message"].createdat, x["last_message"].id), reverse=True)
    return result


@router.get("/dialogs/{dialog_id}/messages", response_model=list[MessageOut])
def api_list_messages(
    dialog_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    dialog = db.query(Dialog).filter(Dialog.id == dialog_id).first()
    if not dialog:
        raise HTTPException(status_code=404, detail="Dialog not found")

    if current_user.id not in (dialog.user1id, dialog.user2id):
        raise HTTPException(status_code=403, detail="Not a participant of this dialog")

    return (
        db.query(Message)
        .filter(Message.dialogid == dialog_id)
        .order_by(Message.createdat.asc(), Message.id.asc())
        .all()
    )


@router.post("/dialogs/{dialog_id}/read")
def api_mark_read(
    dialog_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    dialog = db.query(Dialog).filter(Dialog.id == dialog_id).first()
    if not dialog:
        raise HTTPException(status_code=404, detail="Dialog not found")
    if current_user.id not in (dialog.user1id, dialog.user2id):
        raise HTTPException(status_code=403, detail="Not a participant of this dialog")

    updated = mark_dialog_read(db, dialog_id, current_user.id)
    return {"updated": updated}
