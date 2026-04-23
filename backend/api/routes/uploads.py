from fastapi import APIRouter, Depends, UploadFile, File, Form, HTTPException
from sqlalchemy.orm import Session
from core.db import get_db
from services.upload_service import create_upload

router = APIRouter(prefix="/uploads", tags=["Uploads"])

@router.post("")
def upload_room_image(
    user_id: str = Form(...),
    room_type: str | None = Form(None),
    image: UploadFile = File(...),
    db: Session = Depends(get_db),
):
    if image.content_type not in ["image/jpeg", "image/png", "image/webp"]:
        raise HTTPException(status_code=400, detail="Unsupported file type")

    try:
        upload = create_upload(db, user_id, image, room_type)
        return {
            "upload_id": str(upload.id),
            "original_image_url": upload.original_image_url,
            "room_type": upload.room_type,
        }
    except Exception as e:
        import traceback
        print(f"UPLOAD ERROR: {str(e)}")
        print(traceback.format_exc())
        raise HTTPException(status_code=500, detail=str(e))
