from sqlalchemy.orm import Session
from models.result import GeneratedResult

def get_results_by_job(db: Session, job_id: str):
    return db.query(GeneratedResult).filter(GeneratedResult.job_id == job_id).all()
