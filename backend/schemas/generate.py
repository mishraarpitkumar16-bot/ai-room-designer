from pydantic import BaseModel, Field

class GenerateRequest(BaseModel):
    upload_id: str
    style_name: str
    custom_prompt: str | None = None
    negative_prompt: str | None = None
    num_outputs: int = 1
    guidance_scale: float = 7.5
    num_inference_steps: int = 30
    edit_mode: str = "full_redesign"
    editable_regions: list[str] = Field(default_factory=list)


class CompareGenerateRequest(BaseModel):
    upload_id: str
    styles: list[str] = Field(default_factory=list)
    custom_prompt: str | None = None
    negative_prompt: str | None = None
    num_outputs: int = 1
    guidance_scale: float = 7.5
    num_inference_steps: int = 30
    edit_mode: str = "full_redesign"
    editable_regions: list[str] = Field(default_factory=list)


class GenerateResponse(BaseModel):
    job_id: str
    job_status: str
    message: str
