from sqlalchemy.orm import Session

from backend.models.achievement import Achievement
from backend.models.plant import Plant
from backend.models.plant_journal_entry import PlantJournalEntry
from backend.models.post import Post
from backend.models.marketplace_ad import MarketplaceAd


def unlock(db: Session, user_id: int, achievement_type: str) -> bool:
    exists = (
        db.query(Achievement)
        .filter(Achievement.authorid == user_id, Achievement.achievementtype == achievement_type)
        .first()
    )
    if exists:
        return False

    a = Achievement(authorid=user_id, achievementtype=achievement_type)
    db.add(a)
    db.commit()
    return True


def recalc(db: Session, user_id: int) -> list[str]:
    unlocked = []

    plants_count = db.query(Plant).filter(Plant.ownerid == user_id).count()
    journal_count = (
        db.query(PlantJournalEntry)
        .join(Plant, Plant.id == PlantJournalEntry.plantid)
        .filter(Plant.ownerid == user_id)
        .count()
    )
    posts_count = db.query(Post).filter(Post.authorid == user_id).count()
    ads_count = db.query(MarketplaceAd).filter(MarketplaceAd.ownerid == user_id).count()

    if plants_count >= 1 and unlock(db, user_id, "FIRST_PLANT"):
        unlocked.append("FIRST_PLANT")
    if plants_count >= 5 and unlock(db, user_id, "PLANTS_5"):
        unlocked.append("PLANTS_5")

    if journal_count >= 1 and unlock(db, user_id, "FIRST_JOURNAL_ENTRY"):
        unlocked.append("FIRST_JOURNAL_ENTRY")
    if journal_count >= 10 and unlock(db, user_id, "JOURNAL_10"):
        unlocked.append("JOURNAL_10")

    if posts_count >= 1 and unlock(db, user_id, "FIRST_POST"):
        unlocked.append("FIRST_POST")
    if ads_count >= 1 and unlock(db, user_id, "FIRST_AD"):
        unlocked.append("FIRST_AD")

    return unlocked
