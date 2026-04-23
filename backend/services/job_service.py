from sqlalchemy.orm import Session
from models.job import DesignJob

PROGRESS_MAP = {
    "queued": 5,
    "preprocessing": 15,
    "segmenting": 30,
    "estimating_depth": 45,
    "generating": 75,
    "matching_products": 90,
    "completed": 100,
    "failed": 100,
}

def create_job(
    db: Session,
    user_id: str,
    upload_id: str,
    style_name: str,
    custom_prompt: str | None,
    negative_prompt: str | None,
    num_outputs: int,
    guidance_scale: float,
    num_inference_steps: int,
    edit_mode: str = "full_redesign",
    editable_regions: list[str] | None = None,
):
    job = DesignJob(
        user_id=user_id,
        upload_id=upload_id,
        style_name=style_name,
        custom_prompt=custom_prompt,
        negative_prompt=negative_prompt,
        num_outputs=num_outputs,
        guidance_scale=guidance_scale,
        num_inference_steps=num_inference_steps,
        edit_mode=edit_mode,
        editable_regions=editable_regions or [],
        job_status="queued",
    )
    db.add(job)
    db.commit()
    db.refresh(job)
    return job

def create_compare_jobs(
    db: Session,
    user_id: str,
    upload_id: str,
    styles: list[str],
    custom_prompt: str | None,
    negative_prompt: str | None,
    num_outputs: int,
    guidance_scale: float,
    num_inference_steps: int,
    edit_mode: str = "full_redesign",
    editable_regions: list[str] | None = None,
):
    jobs = []
    for style_name in styles:
        job = create_job(
            db=db,
            user_id=user_id,
            upload_id=upload_id,
            style_name=style_name,
            custom_prompt=custom_prompt,
            negative_prompt=negative_prompt,
            num_outputs=num_outputs,
            guidance_scale=guidance_scale,
            num_inference_steps=num_inference_steps,
            edit_mode=edit_mode,
            editable_regions=editable_regions or [],
        )
        jobs.append(job)
    return jobs


def get_job_progress(job_status: str) -> int:
    return PROGRESS_MAP.get(job_status, 0)
