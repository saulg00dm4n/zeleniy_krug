from sqlalchemy import Date, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from backend.db.base import Base


class PlantJournalEntry(Base):
    __tablename__ = "plantjournalentries"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)

    plantid: Mapped[int] = mapped_column(ForeignKey("plants.id"), nullable=False, index=True)

    entrydate: Mapped["Date"] = mapped_column(Date, nullable=False)

    height: Mapped[float | None] = mapped_column(Float, nullable=True)
    temperature: Mapped[float | None] = mapped_column(Float, nullable=True)
    humidity: Mapped[float | None] = mapped_column(Float, nullable=True)

    photourl: Mapped[str | None] = mapped_column(String(1024), nullable=True)
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)

    plant = relationship("Plant", back_populates="journal_entries")
