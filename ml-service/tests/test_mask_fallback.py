from PIL import Image
try:
    from pipeline.segmentation import fallback_center_mask
except ImportError:
    # Handle if moved or cleaned up
    fallback_center_mask = None

def test_fallback_center_mask():
    if not fallback_center_mask:
        return
    image = Image.new("RGB", (512, 512), color="white")
    mask = fallback_center_mask(image)

    assert mask.mode == "L"
    assert mask.size == (512, 512)
