# AI Interior Room Redesigner 🛋️✨

![CI](https://github.com/arpitkumarmishra/ai_room_designer/actions/workflows/ci.yml/badge.svg)
![Docker Build](https://github.com/arpitkumarmishra/ai_room_designer/actions/workflows/docker.yml/badge.svg)

A production-ready full-stack AI application that empowers users to restyle and redesign their rooms using cutting-edge deep learning models. 

## High-Level Architecture
1. **Frontend**: Next.js (App Router), Tailwind CSS, Zustand. Provide a rich user UI involving drag-and-drop, sliders, and region-wise recommendation components.
2. **Backend**: FastAPI, PostgreSQL (pgvector). Manages jobs, user generations, API routes, and catalogs.
3. **ML Service**: Python, Diffusers, Celery, Redis. Performs robust heavy-duty model inference asynchronously utilizing background job queues.

### Core Pipelines
- **Segment Anything (SAM)**: Computes high-fidelity editable object regions.
- **CLIP Integration**: Semantically matches masks from SAM, and finds corresponding furniture items from the `product_catalog` stored in `pgvector`.
- **Depth Anything V2**: Accurately preserves the structural geometry of user uploads.
- **Stable Diffusion XL Inpainting & ControlNet**: Imbues original photo layers dynamically with targeted styles and components.

## Local Development Setup

### 1. Requirements
Ensure you have Docker, Node.js (v18+), and Python 3.10+ installed.

### 2. Environment Variables
Copy `.env.example` into a local `.env`:
```bash
cp .env.example .env
```
Ensure HuggingFace caches are properly set if you require manual SDXL/ControlNet auth tokens.

### 3. Launching
We provide simple Make bindings:
```bash
make dev
```
This runs `docker-compose up -d` for `postgres` and `redis`. Next, run each service layer independently to debug logic logs:
- **Backend:** `cd backend && uvicorn main:app --reload`
- **Worker:** `cd ml-service && celery -A worker worker --loglevel=info`
- **Frontend:** `cd frontend && npm run dev`

## Production Deployment
The entire monorepo can be seamlessly deployed utilizing the isolated Dockerfiles. A structured unified entry point exists via `docker-compose.prod.yml`:
```bash
make prod
```
Containers will be bound appropriately across `ml-worker`, `backend`, `frontend`, and dependencies.

## Troubleshooting
- **Missing HuggingFace Models**:
  Run `huggingface-cli login` and input an active read-access token. Some models (like SAM `sam_vit_h_4b8939.pth`) might need to be proactively `wget` into the `ml-service/` root depending on cache state. 
- **Database Extension Error `pgvector` missing?**
  Ensure you are using the `pgvector/pgvector:pg16` Docker image detailed within the repository configurations. Standard `postgres:15` images will fail initialization hooks.
- **Out of Memory Error (OOM) on Local System**:
  In `.env`, set `ENABLE_CPU_OFFLOAD=true` which dynamically shifts model layers back and forth between VRAM and RAM during sequential pipeline transitions. Device fallback logic will resort to `mps` on Mac Silicon automatically.
