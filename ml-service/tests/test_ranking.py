from PIL import Image
from pipeline.ranking import simple_rank_outputs

def test_simple_rank_outputs():
    img1 = Image.new("RGB", (256, 256), color="white")
    img2 = Image.new("RGB", (256, 256), color="gray")

    ranked = simple_rank_outputs([img1, img2])

    assert len(ranked) == 2
    assert isinstance(ranked[0][1], float)
