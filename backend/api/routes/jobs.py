from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from core.db import get_db
from models.job import DesignJob
from services.job_service import get_job_progress

router = APIRouter(prefix="/jobs", tags=["Jobs"])

@router.get("/{job_id}")
def get_job_status(job_id: str, db: Session = Depends(get_db)):
    job = db.query(DesignJob).filter(DesignJob.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    return {
        "job_id": str(job.id),
        "job_status": job.job_status,
        "progress": get_job_progress(job.job_status),
        "current_stage": job.job_status,
        "error_message": job.error_message,
    }
