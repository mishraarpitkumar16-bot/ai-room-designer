from __future__ import annotations
import cv2
import numpy as np

def split_connected_components(binary_mask: np.ndarray, min_area: int = 300) -> list[np.ndarray]:
    """
    binary_mask: bool or uint8, foreground=True/1
    returns list of bool masks
    """
    mask_uint8 = (binary_mask.astype(np.uint8) * 255)
    num_labels, labels, stats, _ = cv2.connectedComponentsWithStats(mask_uint8, connectivity=8)

    components = []
    for label_idx in range(1, num_labels):
        area = int(stats[label_idx, cv2.CC_STAT_AREA])
        if area < min_area:
            continue
        comp = labels == label_idx
        components.append(comp)

    return components
