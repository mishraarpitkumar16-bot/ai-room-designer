import uuid
from sqlalchemy import Column, String, DateTime, ForeignKey, Text, Integer, Numeric
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.sql import func
from core.db import Base


class DesignJob(Base):
    __tablename__ = "design_jobs"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    upload_id = Column(UUID(as_uuid=True), ForeignKey("room_uploads.id", ondelete="CASCADE"), nullable=False)

    job_status = Column(String(30), nullable=False, default="queued")
    style_name = Column(String(80), nullable=False)
    custom_prompt = Column(Text, nullable=True)
    negative_prompt = Column(Text, nullable=True)

    guidance_scale = Column(Numeric(4, 2), nullable=True)
    num_inference_steps = Column(Integer, nullable=True)
    num_outputs = Column(Integer, default=1)

    edit_mode = Column(String(50), nullable=False, default="full_redesign")
    editable_regions = Column(JSONB, nullable=True)
    edit_summary = Column(Text, nullable=True) # New: clarification of changes


    started_at = Column(DateTime, nullable=True)
    completed_at = Column(DateTime, nullable=True)
    failed_at = Column(DateTime, nullable=True)
    error_message = Column(Text, nullable=True)
    created_at = Column(DateTime, server_default=func.now())
