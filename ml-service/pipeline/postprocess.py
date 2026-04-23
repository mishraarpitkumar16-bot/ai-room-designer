from PIL import Image

def composite_with_mask(
    original: Image.Image,
    generated: Image.Image,
    mask: Image.Image
) -> Image.Image:
    original = original.convert("RGB")
    generated = generated.convert("RGB")
    mask = mask.convert("L")
    return Image.composite(generated, original, mask)
