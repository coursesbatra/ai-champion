"""A tiny MCP client. Run: uv run python -m scripts.mcp_client"""

import asyncio
import os
import sys

from mcp import Client, StdioServerParameters


async def main() -> None:
    server = StdioServerParameters(
        command=sys.executable,
        args=["mcp_server.py"],
        env={**os.environ, "MCP_USER_EMAIL": "asha@acme.test"},
    )
    async with Client(server) as client:
        listed = await client.list_tools()  # discovery: the client learns the tools at run time
        for tool in listed.tools:
            print(f"- {tool.name}: {tool.description}")

        result = await client.call_tool("search_knowledge_base", {"query": "home office budget"})
        print("\nResult:", result.content[0].text[:300])

        documents = await client.read_resource("company://documents")
        print("\nDocuments:", documents.contents[0].text)


if __name__ == "__main__":
    asyncio.run(main())
