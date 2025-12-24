from fastapi import Depends, FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordRequestForm
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy.orm import Session
from datetime import date, datetime
from typing import Optional

from backend.core.security import create_access_token, hash_password, verify_password
from backend.core.auth import get_current_user
from backend.db.base import Base
from backend.db.session import engine, get_db
from backend.models.user import User  # noqa: F401
from backend.models.plant import Plant  # noqa: F401
from backend.models.plant_journal_entry import PlantJournalEntry  # noqa: F401
from backend.models.group import Group  # noqa: F401
from backend.models.post import Post  # noqa: F401
from backend.models.marketplace_ad import MarketplaceAd  # noqa: F401
from backend.models.achievement import Achievement  # noqa: F401
from backend.models.message import Message  # noqa: F401
from backend.services.achievements import recalc as recalc_achievements
from backend.models.dialog import Dialog  # noqa: F401

from fastapi.staticfiles import StaticFiles
from fastapi import UploadFile, File
import uuid
import os

app = FastAPI(title="Zeleniy Krug API")

from backend.routes.messages import router as messages_router

app.include_router(messages_router)

os.makedirs("backend/static/avatars", exist_ok=True)
app.mount("/static", StaticFiles(directory="backend/static"), name="static")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def on_startup():
    Base.metadata.create_all(bind=engine)


@app.get("/health")
def health():
    return {"status": "ok"}


class RegisterPayload(BaseModel):
    username: str = Field(min_length=3, max_length=50)
    email: EmailStr
    password: str = Field(min_length=8, max_length=64)


@app.post("/auth/register")
def register(payload: RegisterPayload, db: Session = Depends(get_db)):
    if len(payload.password.encode("utf-8")) > 72:
        raise HTTPException(status_code=422, detail="Password is too long (bcrypt limit is 72 bytes)")

    exists = (
        db.query(User)
        .filter((User.username == payload.username) | (User.email == payload.email))
        .first()
    )

    if exists:
        raise HTTPException(status_code=400, detail="Username or email already exists")

    user = User(
        username=payload.username,
        email=payload.email.strip().lower(),
        passwordhash=hash_password(payload.password),
        avatarurl=None,
        rating=0.0,
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    token = create_access_token(subject=str(user.id))
    return {"access_token": token, "token_type": "bearer", "user": {"id": user.id, "username": user.username}}


@app.post("/auth/login")
def login(form: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    email = form.username.strip().lower()
    user = db.query(User).filter(User.email == email).first()
    if not user or not verify_password(form.password, user.passwordhash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")

    token = create_access_token(subject=str(user.id))
    return {"access_token": token, "token_type": "bearer"}


class MeOut(BaseModel):
    id: int
    username: str
    email: EmailStr
    avatarurl: Optional[str] = None
    rating: float = 0.0


@app.get("/me", response_model=MeOut)
def me(current_user: User = Depends(get_current_user)):
    return current_user


class PlantCreate(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    type: str = Field(min_length=1, max_length=50)
    plantingdate: Optional[date] = None
    harvestdate: Optional[date] = None
    notes: Optional[str] = None


class PlantOut(BaseModel):
    id: int
    ownerid: int
    name: str
    type: str
    plantingdate: Optional[date] = None
    harvestdate: Optional[date] = None
    notes: Optional[str] = None


class JournalEntryCreate(BaseModel):
    entrydate: date
    height: Optional[float] = None
    temperature: Optional[float] = None
    humidity: Optional[float] = None
    photourl: Optional[str] = None
    notes: Optional[str] = None


class JournalEntryOut(BaseModel):
    id: int
    plantid: int
    entrydate: date
    height: Optional[float] = None
    temperature: Optional[float] = None
    humidity: Optional[float] = None
    photourl: Optional[str] = None
    notes: Optional[str] = None


@app.post("/plants", response_model=PlantOut)
def create_plant(
        payload: PlantCreate,
        db: Session = Depends(get_db),
        current_user: User = Depends(get_current_user),
):
    plant = Plant(
        ownerid=current_user.id,
        name=payload.name,
        type=payload.type,
        plantingdate=payload.plantingdate,
        harvestdate=payload.harvestdate,
        notes=payload.notes,
    )
    db.add(plant)
    db.commit()
    db.refresh(plant)
    recalc_achievements(db, current_user.id)
    return plant


@app.get("/plants", response_model=list[PlantOut])
def list_my_plants(
        db: Session = Depends(get_db),
        current_user: User = Depends(get_current_user),
):
    plants = (
        db.query(Plant)
        .filter(Plant.ownerid == current_user.id)
        .order_by(Plant.id.desc())
        .all()
    )
    return plants


@app.post("/plants/{plant_id}/journal", response_model=JournalEntryOut)
def add_journal_entry(
        plant_id: int,
        payload: JournalEntryCreate,
        db: Session = Depends(get_db),
        current_user: User = Depends(get_current_user),
):
    plant = db.query(Plant).filter(Plant.id == plant_id, Plant.ownerid == current_user.id).first()
    if not plant:
        raise HTTPException(status_code=404, detail="Plant not found")

    entry = PlantJournalEntry(
        plantid=plant.id,
        entrydate=payload.entrydate,
        height=payload.height,
        temperature=payload.temperature,
        humidity=payload.humidity,
        photourl=payload.photourl,
        notes=payload.notes,
    )
    db.add(entry)
    db.commit()
    db.refresh(entry)
    recalc_achievements(db, current_user.id)
    return entry


@app.get("/plants/{plant_id}/journal", response_model=list[JournalEntryOut])
def list_journal_entries(
        plant_id: int,
        db: Session = Depends(get_db),
        current_user: User = Depends(get_current_user),
):
    plant = db.query(Plant).filter(Plant.id == plant_id, Plant.ownerid == current_user.id).first()
    if not plant:
        raise HTTPException(status_code=404, detail="Plant not found")

    entries = (
        db.query(PlantJournalEntry)
        .filter(PlantJournalEntry.plantid == plant.id)
        .order_by(PlantJournalEntry.entrydate.asc(), PlantJournalEntry.id.asc())
        .all()
    )
    return entries


class PlantStatPoint(BaseModel):
    date: date
    height: float


class PlantStatsOut(BaseModel):
    plantid: int
    first_entrydate: Optional[date] = None
    last_entrydate: Optional[date] = None
    min_height: Optional[float] = None
    max_height: Optional[float] = None
    last_height: Optional[float] = None
    points: list[PlantStatPoint]


@app.get("/plants/{plant_id}/stats", response_model=PlantStatsOut)
def plant_stats(
        plant_id: int,
        db: Session = Depends(get_db),
        current_user: User = Depends(get_current_user),
):
    plant = db.query(Plant).filter(Plant.id == plant_id, Plant.ownerid == current_user.id).first()
    if not plant:
        raise HTTPException(status_code=404, detail="Plant not found")

    entries = (
        db.query(PlantJournalEntry)
        .filter(PlantJournalEntry.plantid == plant.id, PlantJournalEntry.height.isnot(None))
        .order_by(PlantJournalEntry.entrydate.asc(), PlantJournalEntry.id.asc())
        .all()
    )

    points = [{"date": e.entrydate, "height": e.height} for e in entries if e.height is not None]

    if not points:
        return {
            "plantid": plant.id,
            "first_entrydate": None,
            "last_entrydate": None,
            "min_height": None,
            "max_height": None,
            "last_height": None,
            "points": [],
        }

    heights = [p["height"] for p in points]
    return {
        "plantid": plant.id,
        "first_entrydate": points[0]["date"],
        "last_entrydate": points[-1]["date"],
        "min_height": min(heights),
        "max_height": max(heights),
        "last_height": points[-1]["height"],
        "points": points,
    }


# ---- Groups

class GroupCreate(BaseModel):
    name: str = Field(min_length=3, max_length=120)


class GroupOut(BaseModel):
    id: int
    userid: int
    name: str
    status: str


# ---- Posts

class PostCreate(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    content: str = Field(min_length=1)


class PostOut(BaseModel):
    id: int
    groupid: int
    authorid: int
    author_username: str
    title: str
    content: str
    createdat: datetime


# ---- Marketplace

class AdCreate(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    description: str = Field(min_length=1)
    price: float = Field(ge=0)


class AdOut(BaseModel):
    id: int
    ownerid: int
    title: str
    description: str
    price: float
    status: str


@app.post("/groups", response_model=GroupOut)
def create_group(
        payload: GroupCreate,
        db: Session = Depends(get_db),
        current_user: User = Depends(get_current_user),
):
    exists = db.query(Group).filter(Group.name == payload.name).first()
    if exists:
        raise HTTPException(status_code=400, detail="Group name already exists")

    g = Group(userid=current_user.id, name=payload.name, status="active")
    db.add(g)
    db.commit()
    db.refresh(g)
    return g


@app.get("/groups", response_model=list[GroupOut])
def list_groups(
        db: Session = Depends(get_db),
        current_user: User = Depends(get_current_user),
):
    groups = db.query(Group).order_by(Group.id.desc()).all()
    return groups


@app.get("/groups/{group_id}", response_model=GroupOut)
def get_group(
        group_id: int,
        db: Session = Depends(get_db),
        current_user: User = Depends(get_current_user),
):
    g = db.query(Group).filter(Group.id == group_id).first()
    if not g:
        raise HTTPException(status_code=404, detail="Group not found")
    return g


@app.post("/groups/{group_id}/posts", response_model=PostOut)
def create_post(
        group_id: int,
        payload: PostCreate,
        db: Session = Depends(get_db),
        current_user: User = Depends(get_current_user),
):
    g = db.query(Group).filter(Group.id == group_id).first()
    if not g:
        raise HTTPException(status_code=404, detail="Group not found")

    p = Post(
        authorid=current_user.id,
        groupid=g.id,
        title=payload.title,
        content=payload.content,
    )
    db.add(p)
    db.commit()
    db.refresh(p)
    recalc_achievements(db, current_user.id)

    return {
        "id": p.id,
        "groupid": p.groupid,
        "authorid": p.authorid,
        "author_username": current_user.username,
        "title": p.title,
        "content": p.content,
        "createdat": p.createdat,
    }


@app.get("/groups/{group_id}/posts", response_model=list[PostOut])
def get_group_posts(
        group_id: int,
        db: Session = Depends(get_db),
        current_user: User = Depends(get_current_user),
):
    posts = (
        db.query(Post, User.username)
        .join(User, Post.authorid == User.id)
        .filter(Post.groupid == group_id)
        .order_by(Post.createdat.desc())
        .all()
    )

    return [
        {
            "id": p.Post.id,
            "groupid": p.Post.groupid,
            "authorid": p.Post.authorid,
            "author_username": p.username,
            "title": p.Post.title,
            "content": p.Post.content,
            "createdat": p.Post.createdat,
        }
        for p in posts
    ]


@app.post("/marketplace/ads", response_model=AdOut)
def create_ad(
        payload: AdCreate,
        db: Session = Depends(get_db),
        current_user: User = Depends(get_current_user),
):
    ad = MarketplaceAd(
        ownerid=current_user.id,
        title=payload.title,
        description=payload.description,
        price=payload.price,
        status="active",
    )
    db.add(ad)
    db.commit()
    db.refresh(ad)
    recalc_achievements(db, current_user.id)
    return ad


@app.get("/marketplace/ads", response_model=list[AdOut])
def list_ads(
        db: Session = Depends(get_db),
        current_user: User = Depends(get_current_user),
):
    ads = db.query(MarketplaceAd).order_by(MarketplaceAd.id.desc()).all()
    return ads


@app.get("/marketplace/ads/mine", response_model=list[AdOut])
def list_my_ads(
        db: Session = Depends(get_db),
        current_user: User = Depends(get_current_user),
):
    ads = (
        db.query(MarketplaceAd)
        .filter(MarketplaceAd.ownerid == current_user.id)
        .order_by(MarketplaceAd.id.desc())
        .all()
    )
    return ads


class AchievementOut(BaseModel):
    id: int
    authorid: int
    achievementtype: str


@app.get("/achievements", response_model=list[AchievementOut])
def my_achievements(
        db: Session = Depends(get_db),
        current_user: User = Depends(get_current_user),
):
    return (
        db.query(Achievement)
        .filter(Achievement.authorid == current_user.id)
        .order_by(Achievement.id.desc())
        .all()
    )


@app.post("/achievements/recalc")
def achievements_recalc(
        db: Session = Depends(get_db),
        current_user: User = Depends(get_current_user),
):
    unlocked_now = recalc_achievements(db, current_user.id)
    return {"unlocked_now": unlocked_now}


@app.post("/users/avatar")
def upload_avatar(
        file: UploadFile = File(...),
        db: Session = Depends(get_db),
        current_user: User = Depends(get_current_user),
):
    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in [".png", ".jpg", ".jpeg", ".webp"]:
        raise HTTPException(status_code=400, detail="Unsupported file type")

    filename = f"{uuid.uuid4().hex}{ext}"
    path = os.path.join("backend/static/avatars", filename)

    with open(path, "wb") as f:
        f.write(file.file.read())

    user = db.query(User).filter(User.id == current_user.id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    user.avatarurl = f"/static/avatars/{filename}"
    db.commit()
    db.refresh(user)

    return {"avatarurl": user.avatarurl}


class UserListOut(BaseModel):
    id: int
    username: str
    avatarurl: Optional[str] = None


@app.get("/users", response_model=list[UserListOut])
def list_users(
        db: Session = Depends(get_db),
        current_user: User = Depends(get_current_user),
):
    users = (
        db.query(User)
        .filter(User.id != current_user.id)
        .order_by(User.username.asc())
        .all()
    )
    return users
