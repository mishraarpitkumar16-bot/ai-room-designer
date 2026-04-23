from pydantic import BaseModel

class UploadResponse(BaseModel):
    upload_id: str
    original_image_url: str
    room_type: str | None = None
