from __future__ import annotations
import numpy as np
from PIL import Image, ImageFilter

from pipeline.sam_utils import area_ratio, touches_border, score_mask
from pipeline.mask_components import split_connected_components
from pipeline.clip_semantics import crop_masked_region, classify_region_with_clip


EDITABLE_LABELS = {
    "sofa",
    "chair",
    "table",
    "coffee_table",
    "bed",
    "lamp",
    "rug",
    "plant",
    "wall_art",
    "storage",
    "decor",
    "curtain",
    "floor",
    "wall",
    "ceiling",
    "window",
}



def clean_mask(mask: np.ndarray) -> Image.Image:
    img = Image.fromarray((mask.astype(np.uint8) * 255), mode="L")
    img = img.filter(ImageFilter.GaussianBlur(radius=5))
    return img


def apply_protected_border(mask: np.ndarray, border_ratio: float = 0.04) -> np.ndarray:
    h, w = mask.shape
    border_y = max(4, int(h * border_ratio))
    border_x = max(4, int(w * border_ratio))

    out = mask.copy()
    out[:border_y, :] = False
    out[h - border_y:, :] = False
    out[:, :border_x] = False
    out[:, w - border_x:] = False
    return out


def classify_sam_masks(
    image: Image.Image,
    sam_masks: list[dict],
    min_area_ratio: float = 0.01,
    max_area_ratio: float = 0.50,
    min_semantic_confidence: float = 0.22,
) -> list[dict]:
    enriched = []

    structural_labels = {"floor", "wall", "ceiling", "window"}

    for i, mask_dict in enumerate(sam_masks):
        seg = mask_dict["segmentation"].astype(bool)
        a_ratio = area_ratio(seg)
        is_border = touches_border(seg, border_px=10)

        # Structural elements can be very large, so we relax max_area_ratio for them later.
        if a_ratio < min_area_ratio:
            continue
        
        components = split_connected_components(seg, min_area=250)
        if not components:
            components = [seg]

        for j, comp in enumerate(components):
            crop = crop_masked_region(image, comp)
            if crop is None:
                continue

            predictions = classify_region_with_clip(crop)
            if not predictions:
                continue

            top_pred = predictions[0]
            label = top_pred["label"]
            score = top_pred["score"]

            # DEBUG LOG
            print(f"DEBUG: Mask {i}.{j} | Label: {label} ({score:.2f}) | Area: {a_ratio:.2f} | Border: {is_border}")

            if score < min_semantic_confidence:
                continue
            if label not in EDITABLE_LABELS:
                continue
            
            # Structural elements are allowed to touch the border and be larger than max_area_ratio
            if label not in structural_labels:
                if is_border:
                    continue
                if a_ratio > max_area_ratio:
                    continue

            enriched.append({
                "segmentation": comp,
                "clip_label": label,
                "clip_score": float(top_pred["score"]),
                "sam_score": float(score_mask(mask_dict)),
                "predictions": predictions,
            })


    return enriched



def merge_semantic_masks(
    classified_masks: list[dict],
    allowed_labels: set[str] | None = None
) -> np.ndarray | None:
    if not classified_masks:
        return None

    if allowed_labels is None:
        allowed_labels = EDITABLE_LABELS

    selected = [
        item["segmentation"]
        for item in classified_masks
        if item["clip_label"] in allowed_labels
    ]

    if not selected:
        return None

    merged = np.zeros(selected[0].shape, dtype=bool)
    for seg in selected:
        merged |= seg

    merged = apply_protected_border(merged, border_ratio=0.04)
    return merged
