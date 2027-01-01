from fastapi import APIRouter

from app.core.auth import AdminUser
from app.core.db import pool

router = APIRouter(prefix="/api/admin", tags=["admin"])


@router.get("/usage")
def usage(admin: AdminUser) -> list[dict]:
    """Calls, tokens and speed of the last 30 days, for the admin's own company only."""
    with pool.connection() as db:
        return db.execute(
            """
            SELECT l.feature, l.model, count(*) AS calls, sum(l.input_tokens) AS input_tokens,
                   sum(l.output_tokens) AS output_tokens, round(avg(l.seconds)::numeric, 1)::float AS avg_seconds
            FROM llm_usage l JOIN users u ON u.id = l.user_id
            WHERE u.tenant_id = %s AND l.created_at > now() - interval '30 days'
            GROUP BY l.feature, l.model ORDER BY calls DESC
            """,
            (admin.tenant_id,),
        ).fetchall()
