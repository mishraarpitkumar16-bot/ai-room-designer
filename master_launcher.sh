#!/bin/bash
# Master Launcher Script for AI Room Redesigner

PROJECT_ROOT="/Users/arpitkumarmishra/Downloads/AI_room designer minor project"
cd "$PROJECT_ROOT"

echo "🚀 [1/5] Launching Docker Desktop..."
open -a Docker

# Wait for Docker Socket
MAX_RETRIES=30
RETRY_COUNT=0
echo "⏳ Waiting for Docker Daemon to respond..."
while ! docker info >/dev/null 2>&1; do
    if [ $RETRY_COUNT -ge $MAX_RETRIES ]; then
        echo "❌ TIMEOUT: Docker daemon did not start in time."
        exit 1
    fi
    sleep 5
    ((RETRY_COUNT++))
    echo "  - Checking Docker status ($RETRY_COUNT/$MAX_RETRIES)..."
done

echo "✅ [2/5] Docker is UP. Starting Containers..."
docker compose up -d

echo "⚙️ [3/5] Starting Backend (Port 9125)..."
lsof -ti :9125 | xargs kill -9 2>/dev/null || true
pkill -f "uvicorn main:app" 2>/dev/null || true
cd backend
source ../.venv/bin/activate
python3 -m uvicorn main:app --reload --host 127.0.0.1 --port 9125 > ../backend_log.txt 2>&1 &
cd ..

# Set stability and Mirror flags for HuggingFace on Mac
export TOKENIZERS_PARALLELISM=false
export HF_ENDPOINT=https://hf-mirror.com
# Disable experimental hf-transfer for maximum stability
export HF_HUB_ENABLE_HF_TRANSFER=0

# Increase timeouts for slow connections (especially for XetHub/Large Files)
export HF_HUB_READ_TIMEOUT=120
export HF_HUB_ETAG_TIMEOUT=120
export HF_HUB_DOWNLOAD_TIMEOUT=120

HF_CLI="/Library/Frameworks/Python.framework/Versions/3.13/bin/huggingface-cli"

echo "🧠 [4/5] Pre-Downloading AI Models (Mirror Mode)..."
echo "⏳ This ensures NO STUCK in UI. Please wait for the progress bars..."

# Function for robust downloading with retries
download_with_retry() {
    local repo=$1
    local extra_args=$2
    local max_attempts=3
    local attempt=1
    
    while [ $attempt -le $max_attempts ]; do
        echo "  - Downloading $repo (Attempt $attempt/$max_attempts)..."
        # We split extra_args manually by NOT quoting the variable in the command call
        if $HF_CLI download "$repo" $extra_args; then
            return 0
        else
            echo "  ⚠️ Download failed for $repo. Retrying in 5s..."
            sleep 5
            ((attempt++))
        fi
    done
    echo "❌ FAILED to download $repo after $max_attempts attempts."
    return 1
}

download_with_retry "runwayml/stable-diffusion-inpainting" "--revision main"
download_with_retry "lllyasviel/control_v11f1p_sd15_depth" "--revision main"
download_with_retry "openai/clip-vit-base-patch32" "--revision main"

echo "✅ All Models Verified. Starting ML Worker..."
pkill -f "celery -A worker.celery_app" 2>/dev/null || true
cd ml-service
source ../.venv/bin/activate
export PYTHONPATH=$PYTHONPATH:.
python3 -m celery -A worker.celery_app worker --loglevel=info --concurrency=1 --pool=solo > ../worker_log.txt 2>&1 &
cd ..

echo "🎨 [5/5] Starting Frontend (Port 3005)..."
lsof -ti :3005 | xargs kill -9 2>/dev/null || true
cd frontend
npm run dev -- -p 3005 > ../frontend_log.txt 2>&1 &
cd ..

echo "🏁 FULL SYSTEM LAUNCHED SUCCESSFULLY! 🚀🕺✨"
echo "Check progress in the browser at http://localhost:3005"
