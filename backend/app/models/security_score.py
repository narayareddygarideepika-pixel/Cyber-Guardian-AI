import uuid
from datetime import datetime
from sqlalchemy import Float, DateTime, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.dialects.postgresql import UUID
from app.core.database import Base


class SecurityScore(Base):
    __tablename__ = "security_scores"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)
    total: Mapped[float] = mapped_column(Float, default=50.0)
    password_security: Mapped[float] = mapped_column(Float, default=10.0)
    fraud_awareness: Mapped[float] = mapped_column(Float, default=10.0)
    phishing_protection: Mapped[float] = mapped_column(Float, default=10.0)
    resume_privacy: Mapped[float] = mapped_column(Float, default=7.5)
    file_security: Mapped[float] = mapped_column(Float, default=7.5)
    user_activity: Mapped[float] = mapped_column(Float, default=5.0)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    user: Mapped["User"] = relationship("User", back_populates="security_score")
