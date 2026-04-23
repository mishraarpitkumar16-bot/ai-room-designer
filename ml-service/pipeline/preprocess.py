from PIL import Image, ImageOps

def load_image(image_path: str) -> Image.Image:
    image = Image.open(image_path).convert("RGB")
    image = ImageOps.exif_transpose(image)
    return image

def resize_for_generation(image: Image.Image, max_side: int = 768) -> Image.Image:
    w, h = image.size
    scale = min(max_side / max(w, h), 1.0)
    new_w = int(w * scale)
    new_h = int(h * scale)

    new_w = (new_w // 8) * 8
    new_h = (new_h // 8) * 8

    new_w = max(new_w, 512)
    new_h = max(new_h, 512)

    return image.resize((new_w, new_h))

def preprocess_input(image_path: str) -> Image.Image:
    image = load_image(image_path)
    image = resize_for_generation(image)
    return image
