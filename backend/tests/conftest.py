import os
import io
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from main import app
from core.db import Base, get_db

TEST_DATABASE_URL = "sqlite:///./test.db"

engine = create_engine(
    TEST_DATABASE_URL,
    connect_args={"check_same_thread": False}
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()

@pytest.fixture(scope="session", autouse=True)
def setup_test_db():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    app.dependency_overrides[get_db] = override_get_db
    yield
    Base.metadata.drop_all(bind=engine)
    if os.path.exists("test.db"):
        os.remove("test.db")

@pytest.fixture
def client():
    return TestClient(app)

@pytest.fixture
def sample_user_payload():
    return {
        "full_name": "Test User",
        "email": "test@example.com",
        "password": "StrongPassword123"
    }

@pytest.fixture
def register_user(client, sample_user_payload):
    response = client.post("/api/v1/auth/register", json=sample_user_payload)
    return response.json()

@pytest.fixture
def sample_room_image():
    fake_image = io.BytesIO()
    fake_image.write(b"fake-image-content")
    fake_image.seek(0)
    return fake_image
