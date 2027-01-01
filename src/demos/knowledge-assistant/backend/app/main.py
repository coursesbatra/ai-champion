import logging
import time
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request

from app.api import admin, agents, auth, chat, documents
from app.core.db import pool

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s %(message)s")
logger = logging.getLogger("app.http")


@asynccontextmanager
async def lifespan(_app: FastAPI):
    pool.open()
    yield
    pool.close()


app = FastAPI(title="Enterprise AI Knowledge Assistant", lifespan=lifespan)


@app.middleware("http")
async def log_requests(request: Request, call_next):
    started = time.perf_counter()
    response = await call_next(request)
    logger.info(
        "%s %s -> %s in %.2fs", request.method, request.url.path, response.status_code, time.perf_counter() - started
    )
    return response


@app.get("/health")
def health() -> dict:
    with pool.connection() as db:
        db.execute("SELECT 1")
    return {"status": "ok"}


for module in (auth, documents, chat, agents, admin):
    app.include_router(module.router)
