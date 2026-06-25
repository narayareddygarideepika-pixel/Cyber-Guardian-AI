"""
Seed script - creates demo user for testing
Run: python seed.py
"""
import asyncio
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from app.core.config import settings
from app.core.database import Base
from app.models.user import User
from app.models.security_score import SecurityScore
from app.core.security import get_password_hash
import uuid


async def seed():
    engine = create_async_engine(settings.DATABASE_URL, echo=False)
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    session_factory = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)

    async with session_factory() as session:
        from sqlalchemy import select
        result = await session.execute(select(User).where(User.email == "demo@cyberguardian.ai"))
        existing = result.scalar_one_or_none()

        if not existing:
            demo_user = User(
                id=uuid.uuid4(),
                email="demo@cyberguardian.ai",
                full_name="Demo User",
                hashed_password=get_password_hash("Demo@123"),
                is_active=True,
                is_verified=True,
            )
            session.add(demo_user)
            await session.flush()

            score = SecurityScore(
                user_id=demo_user.id,
                total=72.0,
                password_security=16.0,
                fraud_awareness=14.0,
                phishing_protection=16.0,
                resume_privacy=11.0,
                file_security=10.0,
                user_activity=5.0,
            )
            session.add(score)
            await session.commit()
            print("✅ Demo user created: demo@cyberguardian.ai / Demo@123")
        else:
            print("ℹ️  Demo user already exists")

    await engine.dispose()


if __name__ == "__main__":
    asyncio.run(seed())
