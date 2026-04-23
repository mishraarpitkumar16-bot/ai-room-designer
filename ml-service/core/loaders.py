import os
import torch
from diffusers import ControlNetModel, UniPCMultistepScheduler
from core.config import settings

def get_torch_dtype():
    # Reverting to float32 for MPS stability (fixes black image NaN issues)
    dtype_str = os.getenv("TORCH_DTYPE", "float32").lower()
    if dtype_str == "float16":
        return torch.float16
    return torch.float32



def get_device():
    import torch
    if torch.cuda.is_available():
        return "cuda"
    if torch.backends.mps.is_available():
        return "mps"
    return "cpu"

DEVICE = get_device()
DTYPE = get_torch_dtype()

print(f"🚀 [WORKER] USING DEVICE: {DEVICE}")
print(f"🚀 [WORKER] USING DTYPE: {DTYPE}")
print(f"🚀 [WORKER] STORAGE_ROOT: {settings.STORAGE_ROOT}")
print(f"🚀 [WORKER] SAM CHECKPOINT: {settings.SAM_CHECKPOINT}")

_depth_estimator = None
_inpaint_controlnet_pipe = None
_sam_mask_generator = None
_clip_model = None
_clip_processor = None

def optimize_pipe(pipe):
    pipe.scheduler = UniPCMultistepScheduler.from_config(pipe.scheduler.config)

    if settings.ENABLE_XFORMERS:
        try:
            pipe.enable_xformers_memory_efficient_attention()
        except Exception:
            pass

    if DEVICE == "mps":
        # Attention slicing and model offloading help on Apple Silicon (Air/8GB).
        pipe.enable_attention_slicing()
        try:
            pipe.enable_model_cpu_offload()
        except Exception:
            pass

    return pipe.to(DEVICE)

def load_depth_model():
    global _depth_estimator
    if _depth_estimator is None:
        from transformers import pipeline as hf_pipeline

        _depth_estimator = hf_pipeline(
            task="depth-estimation",
            model="depth-anything/Depth-Anything-V2-Small-hf",
            device=DEVICE,
        )
    return _depth_estimator

def load_inpaint_controlnet_pipeline():
    global _inpaint_controlnet_pipe
    if _inpaint_controlnet_pipe is not None:
        return _inpaint_controlnet_pipe

    controlnet = ControlNetModel.from_pretrained(
        settings.CONTROLNET_DEPTH_MODEL_ID,
        torch_dtype=DTYPE,
        variant=None,
        low_cpu_mem_usage=True
    )

    try:
        from diffusers import StableDiffusionControlNetInpaintPipeline

        pipe = StableDiffusionControlNetInpaintPipeline.from_pretrained(
            settings.SD_INPAINT_MODEL_ID,
            controlnet=controlnet,
            torch_dtype=DTYPE,
            variant=None,
            low_cpu_mem_usage=True,
            safety_checker=None
        )
        _inpaint_controlnet_pipe = optimize_pipe(pipe)
        return _inpaint_controlnet_pipe

    except Exception:
        from diffusers import AutoPipelineForInpainting

        pipe = AutoPipelineForInpainting.from_pretrained(
            settings.SD_INPAINT_MODEL_ID,
            controlnet=controlnet,
            torch_dtype=DTYPE,
            safety_checker=None
        )
        _inpaint_controlnet_pipe = optimize_pipe(pipe)
        return _inpaint_controlnet_pipe

def load_sam_mask_generator():
    global _sam_mask_generator
    if _sam_mask_generator is not None:
        return _sam_mask_generator

    from segment_anything import sam_model_registry, SamAutomaticMaskGenerator

    try:
        # On Mac, SAM's internal grid generation often trips float64 errors on MPS.
        # Running SAM on CPU is safer and sufficiently fast for interior masking.
        sam_device = "cpu" if DEVICE == "mps" else DEVICE
        sam = sam_model_registry[settings.SAM_MODEL_TYPE](checkpoint=settings.SAM_CHECKPOINT)
        sam = sam.to(device=sam_device)
    except Exception as e:
        print(f"FAILED TO LOAD SAM CHECKPOINT: {e}. Falling back to empty mask.")
        return None

    _sam_mask_generator = SamAutomaticMaskGenerator(
        model=sam,
        points_per_side=settings.SAM_POINTS_PER_SIDE,
        pred_iou_thresh=settings.SAM_PRED_IOU_THRESH,
        stability_score_thresh=settings.SAM_STABILITY_SCORE_THRESH,
        min_mask_region_area=settings.SAM_MIN_MASK_REGION_AREA,
    )
    return _sam_mask_generator

def load_clip():
    global _clip_model, _clip_processor
    if _clip_model is not None and _clip_processor is not None:
        return _clip_model, _clip_processor

    from transformers import CLIPModel, CLIPProcessor

    _clip_model = CLIPModel.from_pretrained(settings.CLIP_MODEL_ID)
    _clip_processor = CLIPProcessor.from_pretrained(settings.CLIP_MODEL_ID)

    _clip_model = _clip_model.to(DEVICE)
    _clip_model.eval()

    return _clip_model, _clip_processor
