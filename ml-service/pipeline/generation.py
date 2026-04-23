import torch
from PIL import Image
from core.loaders import load_inpaint_controlnet_pipeline, DEVICE
from pipeline.prompts import DEFAULT_NEGATIVE_PROMPT

def build_generators(num_outputs: int, seed: int, device: str):
    generators = []
    for i in range(num_outputs):
        if device == "cuda":
            g = torch.Generator(device="cuda").manual_seed(seed + i)
        else:
            g = torch.Generator().manual_seed(seed + i)
        generators.append(g)
    return generators

def run_controlnet_inpaint_generation(
    prompt: str,
    original_image: Image.Image,
    mask_image: Image.Image,
    depth_image: Image.Image,
    num_outputs: int = 1,
    negative_prompt: str | None = None,
    num_inference_steps: int = 25,
    guidance_scale: float = 8.5,
    strength: float = 0.82,
    controlnet_conditioning_scale: float = 0.9,
    seed: int = 42,
):
    """
    image       -> original room photo
    mask_image  -> white = edit, black = preserve
    control image -> depth map
    """
    pipe = load_inpaint_controlnet_pipeline()

    generators = build_generators(num_outputs, seed, DEVICE)

    # Match sizes
    width, height = original_image.size
    depth_image = depth_image.resize((width, height))
    mask_image = mask_image.resize((width, height))

    result = pipe(
        prompt=[prompt] * num_outputs,
        image=original_image,
        mask_image=mask_image,
        control_image=depth_image,
        negative_prompt=[negative_prompt or DEFAULT_NEGATIVE_PROMPT] * num_outputs,
        num_inference_steps=num_inference_steps,
        guidance_scale=guidance_scale,
        strength=strength,
        controlnet_conditioning_scale=controlnet_conditioning_scale,
        generator=generators,
    )

    return result.images
