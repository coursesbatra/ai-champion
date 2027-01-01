from dataclasses import dataclass


@dataclass(frozen=True)
class User:
    """Who is asking. Every query that reads documents needs it."""

    id: int
    email: str
    tenant_id: str
    roles: list[str]

    @property
    def is_admin(self) -> bool:
        return "admin" in self.roles


def find_user(db, email: str) -> User | None:
    row = db.execute("SELECT id, email, tenant_id, roles FROM users WHERE email = %s", (email,)).fetchone()
    return User(**row) if row else None
