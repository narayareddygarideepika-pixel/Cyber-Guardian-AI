from sqlalchemy.ext.asyncio import (
    create_async_engine,
    AsyncSession,
    async_sessionmaker,
)
from sqlalchemy.orm import DeclarativeBase
from app.core.config import settings


class Base(DeclarativeBase):
    pass


# ── Connection pool tuned for typical SaaS workload ──────────────────────────
engine = create_async_engine(
    settings.DATABASE_URL,
    echo=settings.DEBUG,
    pool_pre_ping=True,       # validate connections before use
    pool_size=10,             # keep 10 persistent connections
    max_overflow=20,          # allow 20 more under burst
    pool_timeout=30,          # wait 30s for a connection before raising
    pool_recycle=1800,        # recycle connections every 30 min
)

AsyncSessionLocal = async_sessionmaker(
    engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autoflush=False,
    autocommit=False,
)


async def get_db():
    async with AsyncSessionLocal() as session:
        try:
            yield session
        except Exception:
            await session.rollback()
            raise
        finally:
            await session.close()


async def create_tables():
    """Create all DB tables on startup."""
    from app.models.user import User                    # noqa: F401
    from app.models.security_scan import SecurityScan  # noqa: F401
    from app.models.security_score import SecurityScore  # noqa: F401
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
