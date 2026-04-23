import argparse
import hashlib
import json
import os
import time
from pathlib import Path

import requests
from PIL import Image
import torch


def sha256_of_file(path: str) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(8192), b""):
            h.update(chunk)
    return "sha256:" + h.hexdigest()


def get_gpu_info():
    if torch.cuda.is_available():
        return {
            "device": "cuda",
            "torch_dtype": os.getenv("TORCH_DTYPE", "float16"),
            "gpu_name": torch.cuda.get_device_name(0),
            "max_memory_allocated_mb": round(torch.cuda.max_memory_allocated() / (1024 * 1024), 2),
        }
    return {
        "device": os.getenv("DEVICE", "cpu"),
        "torch_dtype": os.getenv("TORCH_DTYPE", "float32"),
        "gpu_name": None,
        "max_memory_allocated_mb": None,
    }


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--image", required=True)
    parser.add_argument("--style", default="modern_minimalist")
    parser.add_argument("--outputs", type=int, default=1)
    parser.add_argument("--steps", type=int, default=20)
    parser.add_argument("--out", required=True)
    args = parser.parse_args()

    image = Image.open(args.image)
    width, height = image.size

    total_start = time.perf_counter()

    reg = requests.post("http://localhost:8000/api/v1/auth/register", json={
        "full_name": "Regression Runner",
        "email": f"regression-{int(time.time())}@example.com",
        "password": "StrongPassword123"
    })
    reg.raise_for_status()
    user_id = reg.json()["user_id"]

    with open(args.image, "rb") as f:
        up = requests.post(
            "http://localhost:8000/api/v1/uploads",
            files={"image": (Path(args.image).name, f, "image/jpeg")},
            data={"user_id": user_id, "room_type": "living_room"}
        )
    up.raise_for_status()
    upload_id = up.json()["upload_id"]

    gen = requests.post("http://localhost:8000/api/v1/generate", json={
        "upload_id": upload_id,
        "style_name": args.style,
        "custom_prompt": "warm premium wooden textures and elegant lighting",
        "negative_prompt": "distorted walls, duplicate objects, bad perspective",
        "num_outputs": args.outputs,
        "guidance_scale": 7.5,
        "num_inference_steps": args.steps
    })
    gen.raise_for_status()
    job_id = gen.json()["job_id"]

    poll_start = time.perf_counter()
    final_job = None
    for _ in range(180):
        r = requests.get(f"http://localhost:8000/api/v1/jobs/{job_id}")
        r.raise_for_status()
        final_job = r.json()
        if final_job["job_status"] == "completed":
            break
        if final_job["job_status"] == "failed":
            raise RuntimeError(f"Job failed: {final_job}")
        time.sleep(5)
    else:
        raise TimeoutError("Timed out waiting for completion")

    total_seconds = time.perf_counter() - total_start
    generation_seconds = time.perf_counter() - poll_start

    results = requests.get(f"http://localhost:8000/api/v1/results/{job_id}")
    results.raise_for_status()
    results_json = results.json()

    products = requests.get(f"http://localhost:8000/api/v1/products/job/{job_id}")
    products.raise_for_status()
    products_json = products.json()

    media_root_candidates = [
        "media",
        "../media",
        "../backend/media",
        "../ml-service/media"
    ]

    semantic_json_path = None
    mask_path = None
    result_hashes = []

    for root in media_root_candidates:
        candidate_dir = os.path.join(root, "jobs", job_id)
        if os.path.isdir(candidate_dir):
            sj = os.path.join(candidate_dir, "semantic_labels.json")
            mp = os.path.join(candidate_dir, "mask.png")
            if os.path.exists(sj):
                semantic_json_path = sj
            if os.path.exists(mp):
                mask_path = mp

    semantic_region_count = 0
    if semantic_json_path and os.path.exists(semantic_json_path):
        with open(semantic_json_path, "r", encoding="utf-8") as f:
            semantic_data = json.load(f)
        semantic_region_count = len(semantic_data.get("items", []))

    mask_coverage_ratio = None
    if mask_path and os.path.exists(mask_path):
        mask = Image.open(mask_path).convert("L")
        pixels = list(mask.getdata())
        whiteish = sum(1 for p in pixels if p > 127)
        mask_coverage_ratio = whiteish / max(len(pixels), 1)

    for item in results_json.get("results", []):
        image_url = item["image_url"]
        if os.path.exists(image_url):
            result_hashes.append(sha256_of_file(image_url))

    metrics = {
        "benchmark_version": "1.0",
        "scenario": {
            "style_name": args.style,
            "num_outputs": args.outputs,
            "num_inference_steps": args.steps
        },
        "image": {
            "width": width,
            "height": height
        },
        "timings": {
            "total_seconds": round(total_seconds, 3),
            "preprocess_seconds": None,
            "segmentation_seconds": None,
            "depth_seconds": None,
            "generation_seconds": round(generation_seconds, 3),
            "ranking_seconds": None,
            "product_matching_seconds": None
        },
        "mask_metrics": {
            "mask_coverage_ratio": round(mask_coverage_ratio, 4) if mask_coverage_ratio is not None else None,
            "semantic_region_count": semantic_region_count
        },
        "product_metrics": {
            "matched_product_count": len(products_json.get("items", [])),
            "matched_regions": len({x["region_label"] for x in products_json.get("items", [])})
        },
        "system": get_gpu_info(),
        "outputs": {
            "generated_count": len(results_json.get("results", [])),
            "result_hashes": result_hashes
        }
    }

    out_path = Path(args.out)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(metrics, indent=2), encoding="utf-8")
    print(json.dumps(metrics, indent=2))

if __name__ == "__main__":
    main()
