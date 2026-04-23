from __future__ import annotations
import numpy as np
from PIL import Image

def overlay_mask_on_image(image: Image.Image, mask: Image.Image) -> Image.Image:
    base = image.convert("RGBA")
    mask_np = np.array(mask.convert("L"))

    overlay = np.zeros((mask_np.shape[0], mask_np.shape[1], 4), dtype=np.uint8)
    overlay[..., 0] = 255
    overlay[..., 3] = (mask_np * 0.35).astype(np.uint8)

    overlay_img = Image.fromarray(overlay, mode="RGBA")
    return Image.alpha_composite(base, overlay_img).convert("RGB")
