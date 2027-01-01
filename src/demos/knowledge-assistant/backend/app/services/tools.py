import json

from app.core.db import pool
from app.core.user import User
from app.services.hybrid import hybrid_search
from app.services.retrieval import ALLOWED


def _tool(name: str, description: str, argument: str, argument_description: str) -> dict:
    return {
        "name": name,
        "description": description,
        "strict": True,
        "input_schema": {
            "type": "object",
            "properties": {argument: {"type": "string", "description": argument_description}},
            "required": [argument],
            "additionalProperties": False,
        },
    }


TOOLS = [
    _tool("search_documents", "Find passages about a topic in the company documents.", "query", "What to look for"),
    _tool("get_policy", "Read one whole document. Use the exact title from a search result.", "title", "The title"),
    _tool("create_action_item", "Create a to-do for the user, when they ask for one.", "title", "A short to-do"),
]
NEEDS_APPROVAL = {"create_action_item"}  # everything that changes data


def search_documents(user: User, query: str) -> str:
    chunks = hybrid_search(query, user)
    return json.dumps([{"title": c.title, "page": c.page, "text": c.content} for c in chunks])


def get_policy(user: User, title: str) -> str:
    with pool.connection() as db:
        rows = db.execute(
            f"SELECT c.page, c.content FROM chunks c JOIN documents d ON d.id = c.document_id "
            f"WHERE {ALLOWED} AND d.title = %(title)s ORDER BY c.id",
            {"tenant": user.tenant_id, "roles": user.roles, "title": title},
        ).fetchall()
    return "\n\n".join(f"Page {r['page']}: {r['content']}" for r in rows) or "No such document"


def create_action_item(user: User, title: str) -> str:
    with pool.connection() as db:
        row = db.execute(
            "INSERT INTO action_items (user_id, title) VALUES (%s, %s) RETURNING id", (user.id, title)
        ).fetchone()
    return f"Created action item {row['id']}"


FUNCTIONS = {f.__name__: f for f in (search_documents, get_policy, create_action_item)}


def run_tool(user: User, name: str, arguments: dict) -> str:
    """The user comes from OUR login, never from the model."""
    if name not in FUNCTIONS:
        raise ValueError(f"Unknown tool: {name}")
    return FUNCTIONS[name](user, **arguments)
