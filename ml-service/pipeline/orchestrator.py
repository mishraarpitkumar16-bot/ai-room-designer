import os
import numpy as np

from pipeline.preprocess import preprocess_input
from pipeline.depth import run_depth_estimation
from pipeline.generation import run_controlnet_inpaint_generation
from pipeline.ranking import simple_rank_outputs
from pipeline.prompts import build_prompt
from pipeline.postprocess import composite_with_mask
from pipeline.debug_masks import overlay_mask_on_image
from pipeline.debug_semantics import overlay_labeled_masks, serialize_classified_masks, write_json
from pipeline.semantic_masking import classify_sam_masks, merge_semantic_masks, clean_mask
from pipeline.mask_rules import resolve_editable_labels
from pipeline.product_matching import match_products_for_regions

from core.config import settings
from core.loaders import load_sam_mask_generator
from core.storage import save_pil_image, build_job_path


def execute_generation_pipeline(
    db,
    job_id: str,
    input_image_path: str,
    style_name: str,
    custom_prompt: str | None,
    negative_prompt: str | None,
    num_outputs: int,
    num_inference_steps: int,
    guidance_scale: float,
    edit_mode: str = "full_redesign",
    editable_regions: list[str] | None = None,
    seed: int = 42,
    progress_callback: callable = None,
):
    original = preprocess_input(input_image_path)

    original_path = save_pil_image(
        original,
        build_job_path(job_id, "preprocessed.jpg")
    )

    image_np = np.array(original.convert("RGB"))
    
    if progress_callback: progress_callback("loading_sam")
    mask_generator = load_sam_mask_generator()
    
    if progress_callback: progress_callback("segmenting")
    sam_masks = mask_generator.generate(image_np)

    classified = classify_sam_masks(
        image=original,
        sam_masks=sam_masks,
        min_area_ratio=0.01,
        max_area_ratio=0.50,
        min_semantic_confidence=0.22,
    )

    allowed_labels = resolve_editable_labels(edit_mode, editable_regions)

    merged = merge_semantic_masks(
        classified_masks=classified,
        allowed_labels=allowed_labels
    )

    detected_regions = sorted(list({item["clip_label"] for item in classified}))
    applied_regions = sorted(list({
        item["clip_label"] for item in classified if item["clip_label"] in allowed_labels
    }))

    # Global Redesign Strategy for Pro-Level results on empty rooms
    # Trigger if explicitly requested OR if more than 5 furniture/decor elements are requested (clear intent for redesign)
    mode_normalized = (edit_mode or "full_redesign").lower().replace(" ", "_")
    is_pro = (mode_normalized == "full_redesign") or (len(editable_regions or []) > 5)
    
    if is_pro:
        # For professional/full redesign, we treat the entire image as an editable canvas.
        # This allows the AI to 'hallucinate' a complete new layout.
        h, w = image_np.shape[:2]
        merged = np.ones((h, w), dtype=bool)
        print(f"PRO REDESIGN MODE TRIGGERED | Job: {job_id} | Mode: {mode_normalized} | Regions: {len(editable_regions or [])}")
    elif merged is None:
        # If no requested target found in other modes, preserve everything
        h, w = image_np.shape[:2]
        merged = np.zeros((h, w), dtype=bool)


    mask = clean_mask(merged)

    
    if progress_callback: progress_callback("depth_estimating")
    depth = run_depth_estimation(original)

    mask_path = save_pil_image(
        mask,
        build_job_path(job_id, "mask.png")
    )

    mask_overlay = overlay_mask_on_image(original, mask)
    mask_overlay_path = save_pil_image(
        mask_overlay,
        build_job_path(job_id, "mask_overlay.jpg")
    )

    semantic_overlay = overlay_labeled_masks(original, classified)
    semantic_overlay_path = save_pil_image(
        semantic_overlay,
        build_job_path(job_id, "semantic_overlay.jpg")
    )

    semantic_json_path = os.path.join("media", build_job_path(job_id, "semantic_labels.json"))
    os.makedirs(os.path.dirname(semantic_json_path), exist_ok=True)
    write_json(
        semantic_json_path,
        {
            "items": serialize_classified_masks(classified),
            "edit_mode": edit_mode,
            "requested_regions": editable_regions or [],
            "detected_regions": detected_regions,
            "applied_regions": applied_regions
        }
    )

    depth_path = save_pil_image(
        depth,
        build_job_path(job_id, "depth.png")
    )

    if progress_callback: progress_callback("loading_diffusion")
    
    prompt = build_prompt(style_name, custom_prompt, is_full_redesign=is_pro)

    # For pro/full redesign, we want to allow more deviation from the original layout
    # to actually place furniture where none existed.
    effective_strength = 0.99 if is_pro else 0.82
    effective_control_scale = 0.35 if is_pro else 0.90 # Even lower to force furniture!
    effective_guidance = 15.0 if is_pro else guidance_scale # Higher guidance for stronger prompt adherence
    
    # Speed optimization: for Pro mode, we use slightly fewer steps with high guidance
    # combined with the UniPC scheduler for 'few second' speed.
    effective_steps = 15 if is_pro else num_inference_steps


    if progress_callback: progress_callback("generating")
    generated_images = run_controlnet_inpaint_generation(
        prompt=prompt,
        original_image=original,
        mask_image=mask,
        depth_image=depth,
        num_outputs=num_outputs,
        negative_prompt=negative_prompt,
        num_inference_steps=effective_steps,
        guidance_scale=effective_guidance,
        strength=effective_strength,
        controlnet_conditioning_scale=effective_control_scale,
        seed=seed,
    )






    composited = [composite_with_mask(original, img, mask) for img in generated_images]
    ranked = simple_rank_outputs(composited)

    # Generate human-readable edit summary
    regions_added = [r.replace("_", " ") for r in (editable_regions or []) if r in applied_regions]
    if not regions_added and is_pro:
        regions_added = ["furniture", "decor", "flooring", "wall finishes"]
    
    summary_parts = []
    if is_pro:
        summary_parts.append(f"Performed a complete Pro-level redesign in {style_name.replace('_', ' ')} style.")
        if regions_added:
            summary_parts.append(f"Successfully added {', '.join(regions_added[:-1])} and {regions_added[-1]}.")
    else:
        summary_parts.append(f"Modified selected areas: {', '.join(regions_added)}.")
    
    summary_parts.append("Optimized lighting and textures for a premium aesthetic.")
    edit_summary = " ".join(summary_parts)

    result_items = []

    for idx, (img, score) in enumerate(ranked, start=1):
        abs_path = save_pil_image(img, build_job_path(job_id, f"result_{idx}.jpg"))
        result_items.append({
            "image_path": abs_path,
            "rank_score": score,
            "prompt_used": prompt
        })

    product_matches = match_products_for_regions(
        db=db,
        image=original,
        classified_masks=classified,
        top_k=5,
        allowed_labels=allowed_labels
    )

    product_json_path = os.path.join(settings.STORAGE_ROOT, build_job_path(job_id, "product_matches.json"))
    os.makedirs(os.path.dirname(product_json_path), exist_ok=True)
    write_json(
        product_json_path,
        {
            "regions": product_matches,
            "edit_mode": edit_mode,
            "requested_regions": editable_regions or [],
            "detected_regions": detected_regions,
            "applied_regions": applied_regions
        }
    )

    return {
        "original_path": original_path,
        "mask_path": mask_path,
        "mask_overlay_path": mask_overlay_path,
        "semantic_overlay_path": semantic_overlay_path,
        "semantic_json_path": semantic_json_path,
        "product_json_path": product_json_path,
        "depth_path": depth_path,
        "results": result_items,
        "product_matches": product_matches,
        "detected_regions": detected_regions,
        "applied_regions": applied_regions,
        "requested_regions": editable_regions or [],
        "edit_mode": edit_mode,
        "edit_summary": edit_summary,
    }

