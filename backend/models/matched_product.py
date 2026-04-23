import uuid
from sqlalchemy import Column, DateTime, ForeignKey, String, Numeric
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.sql import func
from core.db import Base

class MatchedProduct(Base):
    __tablename__ = "matched_products"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    job_id = Column(UUID(as_uuid=True), ForeignKey("design_jobs.id", ondelete="CASCADE"), nullable=False)
    result_id = Column(UUID(as_uuid=True), ForeignKey("generated_results.id", ondelete="CASCADE"), nullable=True)
    product_id = Column(UUID(as_uuid=True), ForeignKey("product_catalog.id", ondelete="CASCADE"), nullable=False)

    region_label = Column(String(80), nullable=True)
    region_score = Column(Numeric(6, 4), nullable=True)
    similarity_score = Column(Numeric(6, 4), nullable=True)
    bbox_json = Column(JSONB, nullable=True)

    created_at = Column(DateTime, server_default=func.now())
