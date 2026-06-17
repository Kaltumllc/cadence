from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field

from app.models.workstream import Status


class WorkstreamBase(BaseModel):
    name: str = Field(min_length=1, max_length=160)
    owner: str = Field(default="", max_length=120)
    status: Status = Status.on_track
    milestone: str = ""
    risks: str = ""
    decision: str = ""
    note: str = ""


class WorkstreamCreate(WorkstreamBase):
    pass


class WorkstreamUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=160)
    owner: str | None = None
    status: Status | None = None
    milestone: str | None = None
    risks: str | None = None
    decision: str | None = None
    note: str | None = None


class WorkstreamRead(WorkstreamBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    created_at: datetime
    updated_at: datetime
