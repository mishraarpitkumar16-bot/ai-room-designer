from typing import List, Tuple
from PIL import Image, ImageStat

def image_brightness_score(img: Image.Image) -> float:
    gray = img.convert("L")
    stat = ImageStat.Stat(gray)
    mean = stat.mean[0] / 255.0
    return 1.0 - abs(mean - 0.55)

def simple_rank_outputs(images: List[Image.Image]) -> List[Tuple[Image.Image, float]]:
    scored = []
    for img in images:
        score = image_brightness_score(img)
        scored.append((img, float(score)))

    scored.sort(key=lambda x: x[1], reverse=True)
    return scored
