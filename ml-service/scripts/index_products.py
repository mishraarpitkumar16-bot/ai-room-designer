from __future__ import annotations
import os
import sys
import requests
from io import BytesIO
from PIL import Image
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

# Handle import issues from ml-service structure fetching backend objects
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '../../backend')))

from core.config import settings
from core.loaders import load_clip, DEVICE
import torch
import torch.nn.functional as F

from models.product import ProductCatalog
from models.product_embedding import ProductEmbedding

engine = create_engine(settings.DATABASE_URL)
SessionLocal = sessionmaker(bind=engine)

@torch.inference_mode()
def get_embedding(image: Image.Image, clip_model, clip_processor):
    inputs = clip_processor(images=image, return_tensors="pt")
    inputs = {
        k: v.to(DEVICE) if hasattr(v, "to") else v
        for k, v in inputs.items()
    }
    feats = clip_model.get_image_features(**inputs)
    feats = F.normalize(feats, p=2, dim=-1)
    return feats[0].detach().float().cpu().tolist()

def load_image_from_url(url: str) -> Image.Image:
    resp = requests.get(url, timeout=30)
    resp.raise_for_status()
    return Image.open(BytesIO(resp.content)).convert("RGB")

def main():
    db = SessionLocal()
    clip_model, clip_processor = load_clip()

    products = db.query(ProductCatalog).filter(
        ProductCatalog.is_active == True,
        ProductCatalog.product_image_url.isnot(None)
    ).all()

    for product in products:
        exists = db.query(ProductEmbedding).filter(
            ProductEmbedding.product_id == product.id
        ).first()
        if exists:
            continue

        try:
            image = load_image_from_url(product.product_image_url)
            embedding = get_embedding(image, clip_model, clip_processor)

            row = ProductEmbedding(
                product_id=product.id,
                embedding=embedding
            )
            db.add(row)
            db.commit()
            print(f"Indexed: {product.product_name}")
        except Exception as e:
            db.rollback()
            print(f"Failed {product.product_name}: {e}")

    db.close()

if __name__ == "__main__":
    main()
