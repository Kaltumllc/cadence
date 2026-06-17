from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.workstream import Workstream
from app.schemas.workstream import WorkstreamCreate, WorkstreamUpdate


def list_for_user(db: Session, user_id: int) -> list[Workstream]:
    stmt = (
        select(Workstream)
        .where(Workstream.user_id == user_id)
        .order_by(Workstream.updated_at.desc())
    )
    return list(db.scalars(stmt))


def get_owned(db: Session, ws_id: int, user_id: int) -> Workstream | None:
    ws = db.get(Workstream, ws_id)
    if ws is None or ws.user_id != user_id:
        return None
    return ws


def create(db: Session, user_id: int, data: WorkstreamCreate) -> Workstream:
    ws = Workstream(user_id=user_id, **data.model_dump())
    db.add(ws)
    db.commit()
    db.refresh(ws)
    return ws


def update(db: Session, ws: Workstream, data: WorkstreamUpdate) -> Workstream:
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(ws, field, value)
    db.add(ws)
    db.commit()
    db.refresh(ws)
    return ws


def delete(db: Session, ws: Workstream) -> None:
    db.delete(ws)
    db.commit()


SAMPLE = [
    dict(name="PdM Vibration Program", owner="M. Ibrahim", status="on_track",
         milestone="Expand sensor coverage to production lines 4-6",
         note="ISO 10816 baselines logged on 12 drives"),
    dict(name="Conveyor Line Reliability", owner="M. Ibrahim", status="blocked",
         milestone="Replace gearbox bearing",
         risks="Spare bearing on backorder, 2-week lead time",
         decision="Confirm temporary speed reduction to 60%",
         note="Root cause confirmed: bearing fatigue"),
    dict(name="PM Compliance Backlog", owner="Maintenance Planner", status="at_risk",
         milestone="Close 18 overdue PMs before audit",
         risks="Two techs out, floor coverage tight",
         decision="Approve weekend OT for two techs",
         note="Backlog down from 42 to 18"),
    dict(name="Critical Spares (MRO)", owner="Maintenance Planner", status="at_risk",
         milestone="Set min/max on top 50 critical parts",
         risks="Drive-motor lead times climbing",
         decision="Approve emergency PO for drive motors",
         note="Top 20 reviewed with planner"),
    dict(name="Dock Leveler PM Overhaul", owner="Reliability Tech", status="complete",
         milestone="All 24 dock levelers serviced", note="Closed out, zero open defects"),
]


def seed_samples(db: Session, user_id: int) -> None:
    for row in SAMPLE:
        db.add(Workstream(user_id=user_id, **row))
    db.commit()
