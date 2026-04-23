from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from core.db import get_db
from schemas.generate import GenerateRequest
from services.job_service import create_job
from worker_client import celery_app

router = APIRouter(prefix="/generate", tags=["Generate"])


@router.post("")
def generate_design(payload: GenerateRequest, db: Session = Depends(get_db)):
    user_id = "00000000-0000-0000-0000-000000000001"

    try:
        job = create_job(
            db=db,
            user_id=user_id,
            upload_id=payload.upload_id,
            style_name=payload.style_name,
            custom_prompt=payload.custom_prompt,
            negative_prompt=payload.negative_prompt,
            num_outputs=payload.num_outputs,
            guidance_scale=payload.guidance_scale,
            num_inference_steps=payload.num_inference_steps,
            edit_mode=payload.edit_mode,
            editable_regions=payload.editable_regions,
        )

        celery_app.send_task("worker.generate_room_design", args=[str(job.id)])

        return {
            "job_id": str(job.id),
            "job_status": job.job_status,
            "message": "Generation job submitted successfully",
        }
    except Exception as e:
        import traceback
        print(f"GENERATE ERROR: {str(e)}")
        print(traceback.format_exc())
        raise HTTPException(status_code=500, detail=str(e))
