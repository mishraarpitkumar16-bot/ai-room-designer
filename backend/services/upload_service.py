import os
import uuid
from fastapi import UploadFile
from sqlalchemy.orm import Session
from core.storage import save_upload_file
from models.upload import RoomUpload

def create_upload(db: Session, user_id: str, file: UploadFile, room_type: str | None):
    ext = os.path.splitext(file.filename or "image.jpg")[1] or ".jpg"
    filename = f"{uuid.uuid4()}{ext}"

    file_path = save_upload_file(file, "uploads", filename)

    upload = RoomUpload(
        user_id=user_id,
        original_image_url=file_path,
        mime_type=file.content_type,
        room_type=room_type,
    )
    db.add(upload)
    db.commit()
    db.refresh(upload)
    return upload
