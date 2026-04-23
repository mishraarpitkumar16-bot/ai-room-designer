from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from core.db import get_db
from models.matched_product import MatchedProduct
from models.product import ProductCatalog

router = APIRouter(prefix="/products", tags=["Products"])

@router.get("/job/{job_id}")
def get_job_products(job_id: str, db: Session = Depends(get_db)):
    rows = (
        db.query(MatchedProduct, ProductCatalog)
        .join(ProductCatalog, ProductCatalog.id == MatchedProduct.product_id)
        .filter(MatchedProduct.job_id == job_id)
        .order_by(MatchedProduct.region_label.asc(), MatchedProduct.similarity_score.desc())
        .all()
    )

    return {
        "job_id": job_id,
        "items": [
            {
                "region_label": mp.region_label,
                "region_score": float(mp.region_score) if mp.region_score is not None else None,
                "similarity_score": float(mp.similarity_score) if mp.similarity_score is not None else None,
                "bbox": mp.bbox_json,
                "product": {
                    "product_id": str(pc.id),
                    "product_name": pc.product_name,
                    "category": pc.category,
                    "brand": pc.brand,
                    "product_image_url": pc.product_image_url,
                    "product_url": pc.product_url,
                    "price": float(pc.price) if pc.price is not None else None,
                    "currency": pc.currency,
                }
            }
            for mp, pc in rows
        ]
    }
