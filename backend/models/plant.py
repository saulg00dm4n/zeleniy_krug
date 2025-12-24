from sqlalchemy import Date, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from backend.db.base import Base


class Plant(Base):
    __tablename__ = "plants"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)

    ownerid: Mapped[int] = mapped_column(ForeignKey("users.id"), nullable=False, index=True)

    name: Mapped[str] = mapped_column(String(100), nullable=False)
    type: Mapped[str] = mapped_column(String(50), nullable=False)

    plantingdate: Mapped["Date | None"] = mapped_column(Date, nullable=True)
    harvestdate: Mapped["Date | None"] = mapped_column(Date, nullable=True)

    notes: Mapped[str | None] = mapped_column(Text, nullable=True)

    owner = relationship("User", backref="plants")
    journal_entries = relationship(
        "PlantJournalEntry",
        back_populates="plant",
        cascade="all, delete-orphan",
    )
