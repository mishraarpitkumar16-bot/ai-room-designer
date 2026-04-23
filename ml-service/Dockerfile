FROM python:3.10-slim
WORKDIR /app
RUN apt-get update && apt-get install -y git libgl1-mesa-glx libglib2.0-0 && rm -rf /var/lib/apt/lists/*
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
# For ML service usually pool solo limits concurrency explicitly due to GPU memory
CMD ["celery", "-A", "worker", "worker", "--loglevel=info", "--pool=solo"]
