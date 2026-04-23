from typing import Optional
from PIL import Image
from core.db import get_db
from core.config import settings
from pipeline.clip_semantics import get_clip_image_embedding
from pipeline.sam_utils import crop_from_segmentation, bbox_from_mask

def lookup_products_pgvector(db, embedding: list[float], region_label: str, top_k: int):
    # Mocking pgvector query for the MVP
    # In a real scenario, this queries the database logic
    return [
        {
            "product_id": "00000000-0000-0000-0000-000000000000",
            "similarity_score": 0.88,
            "metadata": {
                "name": f"Dummy matched {region_label}",
                "brand": "BrandX",
                "price": 199.99,
                "product_url": "https://example.com"
            }
        }
    ]

def match_products_for_regions(
    db,
    image: Image.Image,
    classified_masks: list[dict],
    top_k: int | None = None,
    allowed_labels: set[str] | None = None,
) -> list[dict]:
    top_k = top_k or settings.PRODUCT_MATCH_TOP_K
    matched = []

    for item in classified_masks:
        seg = item["segmentation"]
        region_label = item["clip_label"]
        region_score = float(item["clip_score"])

        if allowed_labels is not None and region_label not in allowed_labels:
            continue

        crop = crop_from_segmentation(image, seg)
        if crop is None:
            continue

        embedding = get_clip_image_embedding(crop)
        products = lookup_products_pgvector(
            db=db,
            embedding=embedding,
            region_label=region_label,
            top_k=top_k
        )

        matched.append({
            "region_label": region_label,
            "region_score": region_score,
            "bbox": bbox_from_mask(seg),
            "products": products
        })

    return matched
