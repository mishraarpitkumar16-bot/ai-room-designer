from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from core.config import settings
from core.db import Base, engine
import os

from api.routes.auth import router as auth_router
from api.routes.uploads import router as uploads_router
from api.routes.generate import router as generate_router
from api.routes.compare_generate import router as compare_generate_router
from api.routes.jobs import router as jobs_router
from api.routes.results import router as results_router
from api.routes.products import router as products_router
from api.routes.history import router as history_router
from models.user import User
from models.product import ProductCatalog
from sqlalchemy.orm import Session

print(f"DEBUG: CONNECTING TO {settings.DATABASE_URL}")
print(f"DEBUG: STORAGE_ROOT IS {settings.STORAGE_ROOT}")

Base.metadata.create_all(bind=engine)

# Seed dummy user
with Session(engine) as session:
    dummy_id = "00000000-0000-0000-0000-000000000001"
    exists = session.query(User).filter(User.id == dummy_id).first()
    if not exists:
        user = User(
            id=dummy_id,
            email="demo@example.com",
            password_hash="hashed_dummy_password",
            full_name="Demo User"
        )
        session.add(user)
        session.commit()

    # Seed dummy product for mock matches
    dummy_product_id = "00000000-0000-0000-0000-000000000000"
    product_exists = session.query(ProductCatalog).filter(ProductCatalog.id == dummy_product_id).first()
    if not product_exists:
        product = ProductCatalog(
            id=dummy_product_id,
            product_name="Modern Designer Sofa (Mock)",
            category="Sofa",
            brand="BrandX",
            price=199.99,
            product_image_url="https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&q=80&w=300",
            product_url="https://example.com"
        )
        session.add(product)
        session.commit()

os.makedirs(settings.STORAGE_ROOT, exist_ok=True)

app = FastAPI(title="AI Interior Room Redesigner API")

app.mount("/media", StaticFiles(directory=settings.STORAGE_ROOT), name="media")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router, prefix=settings.API_PREFIX)
app.include_router(uploads_router, prefix=settings.API_PREFIX)
app.include_router(generate_router, prefix=settings.API_PREFIX)
app.include_router(compare_generate_router, prefix=settings.API_PREFIX)
app.include_router(jobs_router, prefix=settings.API_PREFIX)
app.include_router(results_router, prefix=settings.API_PREFIX)
app.include_router(products_router, prefix=settings.API_PREFIX)
app.include_router(history_router, prefix=settings.API_PREFIX)

@app.get("/")
def root():
    return {"message": "Backend is running"}
