import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.core.database import engine
from app.models.user_profile import Base as ProfileBase
from app.models.conversation_log import ConversationLog  # noqa: F401
from app.models.journal import JournalEntry  # noqa: F401
from app.api.routes import auth, chat, insights, journal, therapy

logging.basicConfig(level=logging.INFO)


@asynccontextmanager
async def lifespan(app: FastAPI):
    if settings.SECRET_KEY == "change-me-in-production":
        logging.warning("SECRET_KEY is the default value - set a real one before deploying!")
    if not settings.GROQ_API_KEY:
        logging.warning("GROQ_API_KEY is empty - chat will return the fallback message.")
    if settings.DATABASE_URL.startswith("sqlite"):
        logging.warning("Using SQLite. Fine locally; on hosting set DATABASE_URL to a Postgres URL.")
    async with engine.begin() as conn:
        await conn.run_sync(ProfileBase.metadata.create_all)
    yield


app = FastAPI(
    title=settings.APP_NAME,
    version=settings.VERSION,
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api/v1")
app.include_router(chat.router, prefix="/api/v1")
app.include_router(insights.router, prefix="/api/v1")
app.include_router(journal.router, prefix="/api/v1")
app.include_router(therapy.router, prefix="/api/v1")


@app.get("/health")
async def health():
    return {"status": "ok", "version": settings.VERSION, "llm_configured": bool(settings.GROQ_API_KEY)}
