import os
from PIL import Image
from core.config import settings

def ensure_dir(path: str):
    os.makedirs(path, exist_ok=True)

def save_pil_image(image: Image.Image, relative_path: str) -> str:
    # STORAGE_ROOT is absolute in .env
    abs_path = os.path.join(settings.STORAGE_ROOT, relative_path)
    ensure_dir(os.path.dirname(abs_path))
    image.save(abs_path)
    return relative_path

def build_job_path(job_id: str, filename: str) -> str:
    return os.path.join("jobs", job_id, filename)
