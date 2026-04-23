from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    DATABASE_URL: str = "postgresql://user:password@localhost:5435/room_redesigner"
    REDIS_URL: str = "redis://localhost:6379/0"
    STORAGE_ROOT: str = "media"

    HF_HOME: str = ".cache/huggingface"

    SD_MODEL_ID: str = "runwayml/stable-diffusion-v1-5"
    SD_INPAINT_MODEL_ID: str = "runwayml/stable-diffusion-inpainting"
    CONTROLNET_DEPTH_MODEL_ID: str = "lllyasviel/control_v11f1p_sd15_depth"
    CONTROLNET_INPAINT_MODEL_ID: str = "lllyasviel/control_v11p_sd15_inpaint"

    DEVICE: str = "cuda"
    TORCH_DTYPE: str = "float16"

    ENABLE_XFORMERS: bool = False
    ENABLE_CPU_OFFLOAD: bool = False

    SAM_CHECKPOINT: str = "checkpoints/sam_vit_b_01ec64.pth"
    SAM_MODEL_TYPE: str = "vit_b"
    SAM_POINTS_PER_SIDE: int = 16

    SAM_PRED_IOU_THRESH: float = 0.88
    SAM_STABILITY_SCORE_THRESH: float = 0.95
    SAM_MIN_MASK_REGION_AREA: int = 400

    CLIP_MODEL_ID: str = "openai/clip-vit-base-patch32"
    SEMANTIC_TOP_K: int = 3
    SEMANTIC_MIN_CONFIDENCE: float = 0.22
    SEMANTIC_ALLOWED_LABELS: str = (
        "sofa,chair,table,coffee_table,bed,lamp,rug,plant,wall_art,storage,decor,curtain,floor,wall,ceiling,window"
    )


    PRODUCT_MATCH_TOP_K: int = 5
    PRODUCT_MATCH_MIN_SCORE: float = 0.18
    PGVECTOR_EMBEDDING_DIM: int = 512

    model_config = SettingsConfigDict(env_file="../.env", extra="ignore")

settings = Settings()
