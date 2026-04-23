import os
import shutil
from fastapi import UploadFile
from .config import settings

def ensure_dir(path: str):
    os.makedirs(path, exist_ok=True)

def save_upload_file(file: UploadFile, subdir: str, filename: str) -> str:
    dir_path = os.path.join(settings.STORAGE_ROOT, subdir)
    ensure_dir(dir_path)

    file_path = os.path.join(dir_path, filename)
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    return os.path.join(subdir, filename)
