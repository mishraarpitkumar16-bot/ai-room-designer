from pydantic import BaseModel

class ResultItem(BaseModel):
    result_id: str
    image_url: str
    preview_url: str | None = None
    rank_score: float | None = None

class ResultResponse(BaseModel):
    job_id: str
    job_status: str
    results: list[ResultItem]
