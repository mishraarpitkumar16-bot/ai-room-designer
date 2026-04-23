import os
import uuid
from datetime import datetime
from celery import Celery
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
from sqlalchemy import Column, String, DateTime, Text, Integer, Numeric
from sqlalchemy.dialects.postgresql import UUID, JSONB

from core.config import settings
from pipeline.orchestrator import execute_generation_pipeline

celery_app = Celery("worker", broker=settings.REDIS_URL, backend=settings.REDIS_URL)

engine = create_engine(settings.DATABASE_URL)
SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)
Base = declarative_base()


class DesignJob(Base):
    __tablename__ = "design_jobs"

    id = Column(UUID(as_uuid=True), primary_key=True)
    upload_id = Column(UUID(as_uuid=True))
    style_name = Column(String(80))
    custom_prompt = Column(Text)
    negative_prompt = Column(Text)
    job_status = Column(String(30))
    error_message = Column(Text)
    started_at = Column(DateTime)
    completed_at = Column(DateTime)
    failed_at = Column(DateTime)
    num_outputs = Column(Integer)
    num_inference_steps = Column(Integer)
    guidance_scale = Column(Numeric(4, 2))
    edit_mode = Column(String(50))
    editable_regions = Column(JSONB)
    edit_summary = Column(Text)



class RoomUpload(Base):
    __tablename__ = "room_uploads"

    id = Column(UUID(as_uuid=True), primary_key=True)
    original_image_url = Column(String)


class GeneratedResult(Base):
    __tablename__ = "generated_results"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    job_id = Column(UUID(as_uuid=True))
    image_url = Column(String)
    preview_url = Column(String)
    rank_score = Column(String)
    prompt_used = Column(Text)


class MatchedProduct(Base):
    __tablename__ = "matched_products"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    job_id = Column(UUID(as_uuid=True))
    result_id = Column(UUID(as_uuid=True))
    product_id = Column(UUID(as_uuid=True))
    region_label = Column(String(80))
    region_score = Column(Numeric(6, 4))
    similarity_score = Column(Numeric(6, 4))
    bbox_json = Column(JSONB)
    created_at = Column(DateTime)


def set_job_status(db, job, status: str):
    job.job_status = status
    db.commit()


@celery_app.task(name="worker.generate_room_design")
def generate_room_design(job_id: str):
    db = SessionLocal()
    job = None

    try:
        job = db.query(DesignJob).filter(DesignJob.id == job_id).first()
        if not job:
            return

        upload = db.query(RoomUpload).filter(RoomUpload.id == job.upload_id).first()
        if not upload:
            job.job_status = "failed"
            job.error_message = "Upload not found"
            job.failed_at = datetime.utcnow()
            db.commit()
            return

        job.started_at = datetime.utcnow()
        set_job_status(db, job, "preprocessing")
        set_job_status(db, job, "loading_models")
        
        # We allow status updates to happen inside the orchestrator by passing a callback
        def progress_callback(status):
            set_job_status(db, job, status)

        pipeline_output = execute_generation_pipeline(
            db=db,
            job_id=str(job.id),
            input_image_path=os.path.join(settings.STORAGE_ROOT, upload.original_image_url),
            style_name=job.style_name,
            custom_prompt=job.custom_prompt,
            negative_prompt=job.negative_prompt,
            num_outputs=job.num_outputs or 1,
            num_inference_steps=job.num_inference_steps or 30,
            guidance_scale=float(job.guidance_scale or 7.5),
            edit_mode=job.edit_mode or "full_redesign",
            editable_regions=job.editable_regions or [],
            seed=42,
            progress_callback=progress_callback
        )

        generated_result_ids = []

        for item in pipeline_output["results"]:
            result = GeneratedResult(
                job_id=job.id,
                image_url=item["image_path"],
                preview_url=item["image_path"],
                rank_score=str(item["rank_score"]),
                prompt_used=item["prompt_used"]
            )
            db.add(result)
            db.flush()
            generated_result_ids.append(result.id)

        set_job_status(db, job, "matching_products")

        for region in pipeline_output.get("product_matches", []):
            for product in region["products"]:
                db.add(
                    MatchedProduct(
                        job_id=job.id,
                        result_id=generated_result_ids[0] if generated_result_ids else None,
                        product_id=product["product_id"],
                        region_label=region["region_label"],
                        region_score=region["region_score"],
                        similarity_score=product["similarity_score"],
                        bbox_json=region["bbox"],
                    )
                )

        job.edit_summary = pipeline_output.get("edit_summary", "")

        job.job_status = "completed"
        job.completed_at = datetime.utcnow()
        db.commit()


    except Exception as e:
        if job:
            db.rollback()
            job.job_status = "failed"
            job.error_message = str(e)
            job.failed_at = datetime.utcnow()
            db.commit()
        raise
    finally:
        db.close()
