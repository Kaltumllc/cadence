import enum

from sqlalchemy import Enum as SAEnum, ForeignKey, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base, TimestampMixin


class Status(str, enum.Enum):
    on_track = "on_track"
    at_risk = "at_risk"
    blocked = "blocked"
    complete = "complete"


class Workstream(Base, TimestampMixin):
    __tablename__ = "workstreams"

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False
    )

    name: Mapped[str] = mapped_column(nullable=False)
    owner: Mapped[str] = mapped_column(nullable=False, default="")
    status: Mapped[Status] = mapped_column(
        SAEnum(Status, name="workstream_status"), nullable=False, default=Status.on_track
    )
    milestone: Mapped[str] = mapped_column(Text, default="")
    risks: Mapped[str] = mapped_column(Text, default="")
    decision: Mapped[str] = mapped_column(Text, default="")
    note: Mapped[str] = mapped_column(Text, default="")

    user: Mapped["User"] = relationship(back_populates="workstreams")  # noqa: F821
