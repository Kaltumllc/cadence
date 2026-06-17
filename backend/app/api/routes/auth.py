from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm

from app.api.deps import CurrentUser, DbDep
from app.core.security import create_access_token
from app.crud import user as user_crud
from app.crud import workstream as ws_crud
from app.schemas.token import Token
from app.schemas.user import UserCreate, UserRead

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register", response_model=UserRead, status_code=status.HTTP_201_CREATED)
def register(data: UserCreate, db: DbDep) -> UserRead:
    if user_crud.get_by_email(db, str(data.email)):
        raise HTTPException(status_code=409, detail="An account with that email already exists.")
    user = user_crud.create(db, data)
    # Give a new account a populated board so the product demonstrates itself immediately.
    ws_crud.seed_samples(db, user.id)
    return user


@router.post("/login", response_model=Token)
def login(db: DbDep, form: Annotated[OAuth2PasswordRequestForm, Depends()]) -> Token:
    user = user_crud.authenticate(db, form.username, form.password)
    if not user:
        raise HTTPException(status_code=401, detail="Incorrect email or password.")
    return Token(access_token=create_access_token(subject=str(user.id)))


@router.get("/me", response_model=UserRead)
def me(current_user: CurrentUser) -> UserRead:
    return current_user
