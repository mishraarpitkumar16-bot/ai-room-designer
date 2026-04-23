import numpy as np
from PIL import Image
from unittest.mock import MagicMock, patch
import sys
import os

# Add ml-service to path
sys.path.append(os.path.join(os.getcwd(), "ml-service"))

from pipeline.semantic_masking import classify_sam_masks
from pipeline.mask_rules import resolve_editable_labels, PRESET_REGION_MAP

def test_structural_masking_logic():
    print("Testing structural masking logic...")
    
    # Mock image (100x100)
    img = Image.new("RGB", (100, 100))
    
    # A mask that touches the border (floor-like)
    floor_mask = np.zeros((100, 100), dtype=bool)
    floor_mask[80:100, :] = True # Bottom strip, touches border
    
    # A mask that is in the center (furniture-like)
    sofa_mask = np.zeros((100, 100), dtype=bool)
    sofa_mask[40:60, 40:60] = True # Central square
    
    # Large mask that touches border (wall-like)
    wall_mask = np.zeros((100, 100), dtype=bool)
    wall_mask[0:40, :] = True # Top strip, touches border, area ratio 0.4
    
    sam_masks = [
        {"segmentation": floor_mask},
        {"segmentation": sofa_mask},
        {"segmentation": wall_mask}
    ]
    
    with patch("pipeline.semantic_masking.classify_region_with_clip") as mock_clip:
        # Mock results for each segment
        mock_clip.side_effect = [
            [{"label": "floor", "score": 0.9}],
            [{"label": "sofa", "score": 0.92}],
            [{"label": "wall", "score": 0.88}]
        ]
        
        # min_semantic_confidence=0.22, max_area_ratio=0.50
        enriched = classify_sam_masks(
            image=img,
            sam_masks=sam_masks,
            min_area_ratio=0.01,
            max_area_ratio=0.50,
            min_semantic_confidence=0.22
        )
        
        labels = [item["clip_label"] for item in enriched]
        print(f"Detected Labels: {labels}")
        
        assert "floor" in labels, "Floor should be detected even if it touches border"
        assert "wall" in labels, "Wall should be detected even if it touches border"
        assert "sofa" in labels, "Sofa should be detected"
        
        # Now check if full_redesign includes floor and wall
        allowed = resolve_editable_labels("full_redesign", None)
        print(f"Allowed labels for full_redesign: {allowed}")
        assert "floor" in allowed
        assert "wall" in allowed
        
    print("✅ Logic Test Passed!")

if __name__ == "__main__":
    try:
        test_structural_masking_logic()
    except Exception as e:
        print(f"❌ Test Failed: {e}")
        sys.exit(1)
