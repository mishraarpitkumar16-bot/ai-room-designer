import os
import sys
import numpy as np
from PIL import Image

# Add current dir to path
sys.path.append(os.getcwd())

from pipeline.preprocess import preprocess_input
from pipeline.orchestrator import execute_generation_pipeline
from core.loaders import load_sam_mask_generator
from pipeline.semantic_masking import classify_sam_masks
from core.config import settings

def debug_image(image_path):
    print(f"--- Debugging Image: {image_path} ---")
    original = preprocess_input(image_path)
    image_np = np.array(original.convert("RGB"))
    
    print("Loading SAM...")
    mask_generator = load_sam_mask_generator()
    
    print("Segmenting...")
    sam_masks = mask_generator.generate(image_np)
    print(f"Total SAM masks: {len(sam_masks)}")

    print("Classifying...")
    classified = classify_sam_masks(
        image=original,
        sam_masks=sam_masks,
        min_area_ratio=0.01,
        max_area_ratio=0.50,
        min_semantic_confidence=0.15, # Lowered for debug
    )
    
    print(f"Total classified segments: {len(classified)}")
    for item in classified:
        print(f"Found: {item['clip_label']} with score {item['clip_score']:.3f}")

if __name__ == "__main__":
    test_img = "/Users/arpitkumarmishra/Downloads/AI_room designer minor project/media/jobs/5dab975f-2be6-4271-9260-f475808ebc15/preprocessed.jpg"
    if not os.path.exists(test_img):

        print(f"Error: {test_img} not found")
        sys.exit(1)
    
    debug_image(test_img)
