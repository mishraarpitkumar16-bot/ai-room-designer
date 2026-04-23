from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from core.db import get_db
from models.job import DesignJob
from services.result_service import get_results_by_job

router = APIRouter(prefix="/results", tags=["Results"])

@router.get("/{job_id}")
def get_results(job_id: str, db: Session = Depends(get_db)):
    job = db.query(DesignJob).filter(DesignJob.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    results = get_results_by_job(db, job_id)

    return {
        "job_id": str(job.id),
        "job_status": job.job_status,
        "edit_summary": job.edit_summary,
        "results": [

            {
                "result_id": str(r.id),
                "image_url": r.image_url,
                "preview_url": r.preview_url,
                "rank_score": float(r.rank_score) if r.rank_score is not None else None,
            }
            for r in results
        ],
    }
