from datetime import UTC, datetime, timedelta
from typing import Annotated

import jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from pwdlib import PasswordHash

from app.core.config import settings
from app.core.db import pool
from app.core.user import User, find_user

ALGORITHM = "HS256"
password_hash = PasswordHash.recommended()
DUMMY_HASH = password_hash.hash("not-a-real-password")
bearer = OAuth2PasswordBearer(tokenUrl="/api/login")


def check_password(email: str, password: str) -> bool:
    with pool.connection() as db:
        row = db.execute("SELECT password_hash FROM users WHERE email = %s", (email,)).fetchone()
    # Verify even for an unknown email, so the response time does not reveal who has an account.
    valid = password_hash.verify(password, row["password_hash"] if row else DUMMY_HASH)
    return valid and row is not None


def create_token(email: str) -> str:
    expires = datetime.now(UTC) + timedelta(hours=8)
    return jwt.encode({"sub": email, "exp": expires}, settings.jwt_secret, algorithm=ALGORITHM)


def get_current_user(token: Annotated[str, Depends(bearer)]) -> User:
    try:
        email = jwt.decode(token, settings.jwt_secret, algorithms=[ALGORITHM])["sub"]
    except (jwt.InvalidTokenError, KeyError) as error:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Please log in again") from error
    with pool.connection() as db:
        user = find_user(db, email)  # read the roles now: a removed role stops working at once
    if user is None:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Please log in again")
    return user


CurrentUser = Annotated[User, Depends(get_current_user)]


def require_admin(user: CurrentUser) -> User:
    if not user.is_admin:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Only admins can do this")
    return user


AdminUser = Annotated[User, Depends(require_admin)]
