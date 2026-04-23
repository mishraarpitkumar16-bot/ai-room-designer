from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from core.db import get_db
from schemas.generate import CompareGenerateRequest
from services.job_service import create_compare_jobs
from worker_client import celery_app
import uuid

router = APIRouter(prefix="/generate", tags=["Generate"])

@router.post("/compare")
def generate_compare(payload: CompareGenerateRequest, db: Session = Depends(get_db)):
    user_id = "00000000-0000-0000-0000-000000000001"

    if not payload.styles:
        raise HTTPException(status_code=400, detail="At least one style is required")

    compare_id = str(uuid.uuid4())

    jobs = create_compare_jobs(
        db=db,
        user_id=user_id,
        upload_id=payload.upload_id,
        styles=payload.styles,
        custom_prompt=payload.custom_prompt,
        negative_prompt=payload.negative_prompt,
        num_outputs=payload.num_outputs,
        guidance_scale=payload.guidance_scale,
        num_inference_steps=payload.num_inference_steps,
        edit_mode=payload.edit_mode,
        editable_regions=payload.editable_regions,
    )

    for job in jobs:
        celery_app.send_task("worker.generate_room_design", args=[str(job.id)])

    return {
        "compare_id": compare_id,
        "jobs": [
            {
                "style_name": job.style_name,
                "job_id": str(job.id),
                "job_status": job.job_status,
            }
            for job in jobs
        ]
    }
