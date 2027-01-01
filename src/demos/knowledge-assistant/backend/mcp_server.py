"""An MCP server over stdio. The MCP client starts this file as a subprocess.
Never print() here: stdout carries the protocol messages."""

import os
from contextlib import asynccontextmanager

from mcp.server import MCPServer

from app.core.db import pool
from app.core.user import User, find_user
from app.services import tools


@asynccontextmanager
async def lifespan(_server: MCPServer):
    with pool:
        yield


server = MCPServer(
    "company-knowledge",
    instructions="Search and read internal company documents. Everything here is read-only.",
    lifespan=lifespan,
)


def current_user() -> User:
    """A local server runs for one person, set by whoever starts it, not by the model."""
    with pool.connection() as db:
        user = find_user(db, os.environ["MCP_USER_EMAIL"])
    if user is None:
        raise ValueError("MCP_USER_EMAIL is not a known user")
    return user


@server.tool()
def search_knowledge_base(query: str) -> str:
    """Find passages about a topic in the company documents. Returns title, page and text."""
    return tools.search_documents(current_user(), query)


@server.tool()
def get_document(title: str) -> str:
    """Read one whole document. Use the exact title from a search result."""
    return tools.get_policy(current_user(), title)


@server.resource("company://documents")
def list_documents() -> str:
    """The titles of all documents this user may read."""
    user = current_user()
    with pool.connection() as db:
        rows = db.execute(
            "SELECT title FROM documents WHERE tenant_id = %s AND allowed_roles && %s::text[] ORDER BY title",
            (user.tenant_id, user.roles),
        ).fetchall()
    return "\n".join(row["title"] for row in rows)


@server.prompt()
def explain_policy(topic: str) -> str:
    """A ready-made question that a person can pick in the client."""
    return f"Search the knowledge base for '{topic}' and explain the rules to a new employee in simple words."


if __name__ == "__main__":
    server.run()
