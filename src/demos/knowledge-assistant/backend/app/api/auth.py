from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm

from app.core.auth import CurrentUser, check_password, create_token

router = APIRouter(prefix="/api", tags=["auth"])


@router.post("/login")
def login(form: Annotated[OAuth2PasswordRequestForm, Depends()]) -> dict:
    if not check_password(form.username, form.password):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Wrong email or password")
    return {"access_token": create_token(form.username), "token_type": "bearer"}


@router.get("/me")
def me(user: CurrentUser) -> dict:
    return {"email": user.email, "is_admin": user.is_admin}
