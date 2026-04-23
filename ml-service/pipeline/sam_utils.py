from __future__ import annotations
import numpy as np

def touches_border(segmentation: np.ndarray, border_px: int = 12) -> bool:
    h, w = segmentation.shape
    if segmentation[:border_px, :].any():
        return True
    if segmentation[h - border_px :, :].any():
        return True
    if segmentation[:, :border_px].any():
        return True
    if segmentation[:, w - border_px :].any():
        return True
    return False

def area_ratio(segmentation: np.ndarray) -> float:
    return float(segmentation.sum()) / float(segmentation.shape[0] * segmentation.shape[1])

def centroid(segmentation: np.ndarray) -> tuple[float, float]:
    ys, xs = np.where(segmentation)
    if len(xs) == 0:
        return 0.0, 0.0
    return float(xs.mean()), float(ys.mean())

def centrality_score(segmentation: np.ndarray) -> float:
    h, w = segmentation.shape
    cx, cy = centroid(segmentation)
    center_x = w / 2.0
    center_y = h / 2.0

    dx = abs(cx - center_x) / max(center_x, 1.0)
    dy = abs(cy - center_y) / max(center_y, 1.0)
    dist = (dx ** 2 + dy ** 2) ** 0.5

    return max(0.0, 1.0 - dist)

def score_mask(mask_dict: dict) -> float:
    """
    SAM automatic masks usually include:
    - segmentation
    - area
    - predicted_iou
    - stability_score
    """
    seg = mask_dict["segmentation"].astype(bool)

    a_ratio = area_ratio(seg)
    cent = centrality_score(seg)
    pred_iou = float(mask_dict.get("predicted_iou", 0.0))
    stability = float(mask_dict.get("stability_score", 0.0))
    border_penalty = 0.35 if touches_border(seg) else 0.0

    # Prefer medium-area, central, stable masks
    area_pref = 1.0
    if a_ratio < 0.01:
        area_pref = 0.2
    elif a_ratio < 0.03:
        area_pref = 0.6
    elif a_ratio > 0.65:
        area_pref = 0.2
    elif a_ratio > 0.45:
        area_pref = 0.5

    score = (
        0.35 * pred_iou +
        0.25 * stability +
        0.25 * cent +
        0.15 * area_pref -
        border_penalty
    )
    return float(score)

def mask_bbox(mask: np.ndarray) -> tuple[int, int, int, int] | None:
    ys, xs = np.where(mask)
    if len(xs) == 0:
        return None
    return int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())

def bbox_from_mask(mask: np.ndarray) -> list[int] | None:
    bbox = mask_bbox(mask)
    if bbox is None:
        return None
    return list(bbox)

def crop_from_segmentation(image: Image.Image, mask: np.ndarray) -> Image.Image | None:
    from PIL import Image
    bbox = mask_bbox(mask)
    if bbox is None:
        return None

    width, height = image.size
    x1, y1, x2, y2 = bbox
    
    # Simple pad
    pw = int((x2 - x1) * 0.05)
    ph = int((y2 - y1) * 0.05)
    
    x1 = max(0, x1 - pw)
    y1 = max(0, y1 - ph)
    x2 = min(width - 1, x2 + pw)
    y2 = min(height - 1, y2 + ph)

    image_np = np.array(image.convert("RGB"))
    crop = image_np[y1:y2 + 1, x1:x2 + 1].copy()
    
    return Image.fromarray(crop)
