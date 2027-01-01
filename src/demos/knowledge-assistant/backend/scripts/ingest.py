"""Run: uv run python -m scripts.ingest "samples/Employee Handbook.pdf" --roles employee"""

import argparse
from pathlib import Path

from app.core.db import pool
from app.services.ingest import ingest_pdf


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("file", type=Path)
    parser.add_argument("--tenant", default="acme")
    parser.add_argument("--roles", nargs="+", default=["employee"])
    args = parser.parse_args()

    with pool:
        document_id = ingest_pdf(args.file.read_bytes(), args.file.stem, args.tenant, args.roles)
        with pool.connection() as db:
            rows = db.execute(
                "SELECT page, left(content, 60) AS preview FROM chunks WHERE document_id = %s ORDER BY id",
                (document_id,),
            ).fetchall()
    print(f"Saved {args.file.stem} as {document_id}")
    for row in rows:
        print(f"  page {row['page']}: {row['preview']}...")


if __name__ == "__main__":
    main()
