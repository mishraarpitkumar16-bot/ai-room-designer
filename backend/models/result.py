import uuid
from sqlalchemy import Column, String, DateTime, ForeignKey, Numeric, Text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func
from core.db import Base

class GeneratedResult(Base):
    __tablename__ = "generated_results"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    job_id = Column(UUID(as_uuid=True), ForeignKey("design_jobs.id", ondelete="CASCADE"), nullable=False)
    image_url = Column(String, nullable=False)
    preview_url = Column(String, nullable=True)
    rank_score = Column(Numeric(6, 3), nullable=True)
    prompt_used = Column(Text, nullable=True)
    created_at = Column(DateTime, server_default=func.now())
