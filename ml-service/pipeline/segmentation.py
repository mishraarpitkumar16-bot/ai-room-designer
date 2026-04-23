from __future__ import annotations
import numpy as np
from PIL import Image

from core.config import settings
from core.loaders import load_sam_mask_generator
from pipeline.semantic_masking import classify_sam_masks, merge_semantic_masks, clean_mask

def pil_to_numpy(image: Image.Image) -> np.ndarray:
    return np.array(image.convert("RGB"))

def fallback_center_mask(image: Image.Image) -> Image.Image:
    width, height = image.size
    mask = np.zeros((height, width), dtype=bool)

    y1 = int(height * 0.18)
    y2 = int(height * 0.88)
    x1 = int(width * 0.12)
    x2 = int(width * 0.88)

    mask[y1:y2, x1:x2] = True
    return clean_mask(mask)

def run_sam_segmentation(image: Image.Image) -> Image.Image:
    """
    Returns final inpainting mask:
    white = edit
    black = preserve
    """
    try:
        image_np = pil_to_numpy(image)
        mask_generator = load_sam_mask_generator()
        sam_masks = mask_generator.generate(image_np)

        if not sam_masks:
            return fallback_center_mask(image)

        classified = classify_sam_masks(
            image=image,
            sam_masks=sam_masks,
            min_area_ratio=0.01,
            max_area_ratio=0.50,
            min_semantic_confidence=settings.SEMANTIC_MIN_CONFIDENCE,
        )

        merged = merge_semantic_masks(classified)
        if merged is None:
            return fallback_center_mask(image)

        return clean_mask(merged)

    except Exception:
        return fallback_center_mask(image)
