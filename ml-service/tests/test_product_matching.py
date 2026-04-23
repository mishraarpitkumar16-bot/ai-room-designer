from PIL import Image
import numpy as np
from pipeline.product_matching import bbox_from_mask

def test_bbox_from_mask():
    mask = np.zeros((100, 100), dtype=bool)
    mask[20:50, 30:60] = True

    bbox = bbox_from_mask(mask)
    assert bbox == [30, 20, 59, 49]
