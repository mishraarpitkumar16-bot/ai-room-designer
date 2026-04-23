from PIL import Image
from core.loaders import load_depth_model

def run_depth_estimation(image: Image.Image) -> Image.Image:
    depth_estimator = load_depth_model()
    result = depth_estimator(image)

    depth = result["depth"]
    if not isinstance(depth, Image.Image):
        depth = Image.fromarray(depth)

    return depth.convert("RGB")
