from __future__ import annotations
import numpy as np
import torch
from PIL import Image
from core.config import settings
from core.loaders import load_clip, DEVICE
from pipeline.semantic_labels import ROOM_OBJECT_LABELS, LABEL_PROMPTS

def get_allowed_labels() -> list[str]:
    env_labels = [x.strip() for x in settings.SEMANTIC_ALLOWED_LABELS.split(",") if x.strip()]
    return [label for label in ROOM_OBJECT_LABELS if label in env_labels] or ROOM_OBJECT_LABELS

def mask_bbox(mask: np.ndarray) -> tuple[int, int, int, int] | None:
    ys, xs = np.where(mask)
    if len(xs) == 0:
        return None
    return int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())

def expand_bbox(
    bbox: tuple[int, int, int, int],
    width: int,
    height: int,
    pad_ratio: float = 0.08
) -> tuple[int, int, int, int]:
    x1, y1, x2, y2 = bbox
    bw = x2 - x1 + 1
    bh = y2 - y1 + 1
    px = int(bw * pad_ratio)
    py = int(bh * pad_ratio)

    x1 = max(0, x1 - px)
    y1 = max(0, y1 - py)
    x2 = min(width - 1, x2 + px)
    y2 = min(height - 1, y2 + py)
    return x1, y1, x2, y2

def crop_masked_region(image: Image.Image, mask: np.ndarray) -> Image.Image | None:
    bbox = mask_bbox(mask)
    if bbox is None:
        return None

    width, height = image.size
    x1, y1, x2, y2 = expand_bbox(bbox, width, height, pad_ratio=0.10)

    image_np = np.array(image.convert("RGB"))
    crop = image_np[y1:y2 + 1, x1:x2 + 1].copy()

    local_mask = mask[y1:y2 + 1, x1:x2 + 1]
    if local_mask.sum() == 0:
        return None

    # background soften
    crop[~local_mask] = (crop[~local_mask] * 0.25).astype(np.uint8)

    return Image.fromarray(crop)

@torch.inference_mode()
def classify_region_with_clip(image_crop: Image.Image) -> list[dict]:
    clip_model, clip_processor = load_clip()

    labels = get_allowed_labels()
    prompts = [LABEL_PROMPTS[label] for label in labels]

    inputs = clip_processor(
        text=prompts,
        images=image_crop,
        return_tensors="pt",
        padding=True
    )

    inputs = {
        k: v.to(DEVICE) if hasattr(v, "to") else v
        for k, v in inputs.items()
    }

    outputs = clip_model(**inputs)
    logits_per_image = outputs.logits_per_image
    probs = logits_per_image.softmax(dim=1)[0]

    top_k = min(settings.SEMANTIC_TOP_K, len(labels))
    top_vals, top_idx = torch.topk(probs, k=top_k)

    results = []
    for score, idx in zip(top_vals.tolist(), top_idx.tolist()):
        results.append({
            "label": labels[idx],
            "score": float(score)
        })
    return results

@torch.inference_mode()
def get_clip_image_embedding(image: Image.Image) -> list[float]:
    clip_model, clip_processor = load_clip()
    inputs = clip_processor(images=image, return_tensors="pt").to(DEVICE)
    outputs = clip_model.get_image_features(**inputs)
    
    # Handle both tensor and object return types
    if isinstance(outputs, torch.Tensor):
        image_features = outputs
    elif hasattr(outputs, "image_embeds"):
        image_features = outputs.image_embeds
    elif hasattr(outputs, "pooler_output"):
        image_features = outputs.pooler_output
    else:
        # Fallback for unexpected types
        image_features = torch.tensor(outputs)
        
    # Normalize for cosine similarity
    image_features = image_features / (image_features.norm(p=2, dim=-1, keepdim=True) + 1e-6)
    return image_features.cpu().numpy()[0].tolist()

