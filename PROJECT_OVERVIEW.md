# AI Interior Room Redesigner: A-to-Z Project Overview 🛋️✨

This document provides a complete breakdown of every technology, model, and architectural component used in this project.

---

## 1. Core Technology Stack
- **Frontend**: 
    - **Next.js 14 (App Router)**: For the web interface.
    - **Tailwind CSS**: For modern, responsive styling.
    - **Zustand**: For lightweight state management.
    - **Lucide React**: For icons.
- **Backend**:
    - **FastAPI (Python)**: High-performance API layer.
    - **PostgreSQL + pgvector**: Database for storing job metadata and performing semantic vector searches for furniture.
    - **Redis**: Asynchronous message broker for handling background AI tasks.
- **ML/Inference**:
    - **Diffusers (HuggingFace)**: Main library for Stable Diffusion.
    - **Celery**: Distributed task queue for running AI models in the background.

## 2. Exact Libraries Used (A-Z)

### Backend & ML Service (Python)
- **FastAPI / Uvicorn**: Web server and API framework.
- **SQLAlchemy / Alembic**: Database ORM and migrations.
- **Psycopg2 / Pgvector**: Postgres connection and vector support.
- **Pydantic**: Data validation and configuration.
- **Celery / Redis**: Task queuing and message brokering.
- **Diffusers / Transformers**: HuggingFace AI model execution.
- **PyTorch / Torchvision**: Deep learning engine and utilities.
- **NumPy**: Numerical array operations.
- **Pillow (PIL)**: Image processing.
- **OpenCV (cv2)**: Computer vision transformations.
- **Segment-Anything**: Facebook's SAM model library.
- **Accelerate / Safetensors**: ML optimization and weights handling.

### Frontend (JavaScript/React)
- **Next.js**: Full-stack React framework.
- **React-Three-Fiber / Drei / Three.js**: 3D rendering in the browser.
- **Axios**: API communication.
- **Framer Motion**: Animations and transitions.
- **Zustand**: State management.
- **Lucide React**: UI Icons.
- **React-Dropzone**: File upload interaction.

## 3. Artificial Intelligence Pipelines (The "Brain")
We use a multi-stage AI pipeline to ensure realistic results:

1.  **Segment Anything Model (SAM)**: 
    - **Purpose**: Automatically "sees" and masks specific objects (walls, floors, furniture) so they can be replaced without affecting the rest of the room.
2.  **Depth Anything V2**:
    - **Purpose**: Generates a 3D depth map of the user's photo. This ensures that new furniture is placed correctly in 3D space, preserving the room's geometry.
3.  **Stable Diffusion XL (SDXL) Inpainting**:
    - **Purpose**: The core image generator. It fills in the masked areas with new designs based on the user's selected style (e.g., Luxury, Modern, Cyberpunk).
4.  **ControlNet (Depth)**:
    - **Purpose**: "Guides" the image generation using the depth map, ensuring the AI doesn't "hallucinate" over structural boundaries like windows or doors.
5.  **CLIP (Contrastive Language-Image Pre-Training)**:
    - **Purpose**: Used for semantic understanding. It helps match the generated visual design with real products from a catalog.

---

## 3. High-Level Workflow
1.  **User Upload**: User uploads a photo of their room via the Next.js frontend.
2.  **Job Creation**: The FastAPI backend creates a job in PostgreSQL and pushes a task to the Redis queue.
3.  **Asynchronous Processing**: The Celery Worker (ML Service) picks up the task.
4.  **AI Execution**: 
    - The image is analyzed (Depth & Segmentation).
    - Stable Diffusion generates the new room design.
5.  **Result Retrieval**: The frontend polls the backend for the job status and displays the final redesigned image once complete.

---

## 4. Hardware Optimization
- **MPS (Metal Performance Shaders)**: Optimized specifically for Apple Silicon (M1/M2/M3 chips).
- **Float16/32 Precision**: Uses mixed precision to balance image quality and generation speed.
- **CPU Offloading**: Dynamically moves model layers between RAM and VRAM to prevent Out-Of-Memory (OOM) errors on local machines.

---

## 5. Deployment & Launch
- **Docker**: Containers for Database (Postgres) and Cache (Redis) ensure the environment is consistent everywhere.
- **Master Launcher**: A custom shell script (`master_launcher.sh`) that automates starting the Docker services, Backend, Worker, and Frontend simultaneously.

---

## 6. Directory Structure
- `/frontend`: Next.js web application.
- `/backend`: FastAPI server logic.
- `/ml-service`: AI models, Celery tasks, and inference pipelines.
- `/media`: Local storage for uploaded and generated images.
