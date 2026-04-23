from pydantic import BaseModel

class JobStatusResponse(BaseModel):
    job_id: str
    job_status: str
    progress: int
    current_stage: str
    error_message: str | None = None
