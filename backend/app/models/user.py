from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base, TimestampMixin


class User(Base, TimestampMixin):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True)
    email: Mapped[str] = mapped_column(unique=True, index=True, nullable=False)
    full_name: Mapped[str] = mapped_column(nullable=False, default="")
    hashed_password: Mapped[str] = mapped_column(nullable=False)

    workstreams: Mapped[list["Workstream"]] = relationship(  # noqa: F821
        back_populates="user", cascade="all, delete-orphan"
    )
