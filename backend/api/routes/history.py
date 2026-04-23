from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from core.db import get_db
from models.job import DesignJob
from models.result import GeneratedResult

router = APIRouter(prefix="/history", tags=["History"])

@router.get("")
def get_user_history(db: Session = Depends(get_db)):
    jobs = db.query(DesignJob).order_by(DesignJob.created_at.desc()).all()
    
    items = []
    for j in jobs:
        preview_url = None
        if j.job_status == "completed":
            result = db.query(GeneratedResult).filter(GeneratedResult.job_id == j.id).first()
            if result:
                preview_url = result.preview_url
                
        items.append({
            "job_id": str(j.id),
            "style_name": j.style_name,
            "job_status": j.job_status,
            "created_at": j.started_at.isoformat() if j.started_at else (j.created_at.isoformat() if hasattr(j, "created_at") else ""),
            "preview_url": preview_url
        })
        
    return {"items": items}
