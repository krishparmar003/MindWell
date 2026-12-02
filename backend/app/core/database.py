from collections.abc import AsyncGenerator
from urllib.parse import urlsplit, urlunsplit, parse_qsl, urlencode

from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker, AsyncSession
from app.core.config import settings


def _prepare_db_url(raw: str) -> tuple[str, dict]:
    """
    Hosted Postgres (Render / Railway / Neon / Supabase) gives postgres:// or postgresql://,
    often with ?sslmode=require. SQLAlchemy+asyncpg needs postgresql+asyncpg:// and does NOT
    accept the `sslmode` query param, so we strip it and pass ssl via connect_args instead.
    """
    url = raw
    if url.startswith("postgres://"):
        url = url.replace("postgres://", "postgresql+asyncpg://", 1)
    elif url.startswith("postgresql://"):
        url = url.replace("postgresql://", "postgresql+asyncpg://", 1)

    connect_args: dict = {}
    if url.startswith("sqlite"):
        connect_args["check_same_thread"] = False
        return url, connect_args

    parts = urlsplit(url)
    query = dict(parse_qsl(parts.query))
    sslmode = query.pop("sslmode", None)
    query.pop("channel_binding", None)   # Neon adds this; asyncpg rejects it
    if sslmode and sslmode != "disable":
        connect_args["ssl"] = "require"
    url = urlunsplit((parts.scheme, parts.netloc, parts.path, urlencode(query), parts.fragment))
    return url, connect_args


db_url, connect_args = _prepare_db_url(settings.DATABASE_URL)

engine = create_async_engine(
    db_url,
    echo=False,
    connect_args=connect_args,
    pool_pre_ping=True,   # survive idle-connection drops on free-tier DBs
)
AsyncSessionLocal = async_sessionmaker(engine, expire_on_commit=False)


async def get_db() -> AsyncGenerator[AsyncSession, None]:
    async with AsyncSessionLocal() as session:
        yield session
