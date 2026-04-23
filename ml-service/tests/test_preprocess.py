from PIL import Image
from pipeline.preprocess import resize_for_generation

def test_resize_for_generation():
    image = Image.new("RGB", (1200, 900), color="white")
    out = resize_for_generation(image)

    assert out.size[0] % 8 == 0
    assert out.size[1] % 8 == 0
    assert out.size[0] <= 768
    assert out.size[1] <= 768
