from __future__ import annotations
import json
import numpy as np
from PIL import Image, ImageDraw

def overlay_labeled_masks(
    image: Image.Image,
    items: list[dict]
) -> Image.Image:
    base = image.convert("RGBA")
    overlay = Image.new("RGBA", base.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)

    for item in items:
        seg = item["segmentation"]
        label = item["clip_label"]
        score = item["clip_score"]

        ys, xs = np.where(seg)
        if len(xs) == 0:
            continue

        x1, y1, x2, y2 = int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())
        draw.rectangle([x1, y1, x2, y2], outline=(255, 0, 0, 180), width=2)
        draw.text((x1 + 4, y1 + 4), f"{label} {score:.2f}", fill=(255, 255, 0, 255))

    return Image.alpha_composite(base, overlay).convert("RGB")

def serialize_classified_masks(items: list[dict]) -> list[dict]:
    out = []
    for item in items:
        ys, xs = np.where(item["segmentation"])
        if len(xs) == 0:
            continue

        out.append({
            "label": item["clip_label"],
            "score": round(float(item["clip_score"]), 4),
            "sam_score": round(float(item["sam_score"]), 4),
            "bbox": [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())],
            "predictions": item["predictions"],
        })
    return out

def write_json(path: str, payload: dict):
    with open(path, "w", encoding="utf-8") as f:
        json.dump(payload, f, indent=2)
