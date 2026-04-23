import uuid
from sqlalchemy import Column, String, DateTime, Boolean, Numeric, Text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func
from core.db import Base

class ProductCatalog(Base):
    __tablename__ = "product_catalog"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    product_name = Column(String(255), nullable=False)
    category = Column(String(80), nullable=True)
    brand = Column(String(120), nullable=True)
    product_image_url = Column(String, nullable=True)
    product_url = Column(String, nullable=True)
    price = Column(Numeric(10, 2), nullable=True)
    currency = Column(String(10), default="INR")
    description = Column(Text, nullable=True)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, server_default=func.now())
