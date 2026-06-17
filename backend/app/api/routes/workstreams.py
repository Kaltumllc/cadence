from fastapi import APIRouter, HTTPException, status

from app.api.deps import CurrentUser, DbDep
from app.crud import workstream as ws_crud
from app.schemas.workstream import WorkstreamCreate, WorkstreamRead, WorkstreamUpdate

router = APIRouter(prefix="/workstreams", tags=["workstreams"])


@router.get("", response_model=list[WorkstreamRead])
def list_workstreams(db: DbDep, current_user: CurrentUser) -> list[WorkstreamRead]:
    return ws_crud.list_for_user(db, current_user.id)


@router.post("", response_model=WorkstreamRead, status_code=status.HTTP_201_CREATED)
def create_workstream(
    data: WorkstreamCreate, db: DbDep, current_user: CurrentUser
) -> WorkstreamRead:
    return ws_crud.create(db, current_user.id, data)


@router.put("/{ws_id}", response_model=WorkstreamRead)
def update_workstream(
    ws_id: int, data: WorkstreamUpdate, db: DbDep, current_user: CurrentUser
) -> WorkstreamRead:
    ws = ws_crud.get_owned(db, ws_id, current_user.id)
    if ws is None:
        raise HTTPException(status_code=404, detail="Workstream not found.")
    return ws_crud.update(db, ws, data)


@router.delete("/{ws_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_workstream(ws_id: int, db: DbDep, current_user: CurrentUser) -> None:
    ws = ws_crud.get_owned(db, ws_id, current_user.id)
    if ws is None:
        raise HTTPException(status_code=404, detail="Workstream not found.")
    ws_crud.delete(db, ws)
