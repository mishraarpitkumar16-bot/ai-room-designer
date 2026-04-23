import os
import sys
from sqlalchemy import create_engine, text
from dotenv import load_dotenv

# Path logic to find .env in project root
project_root = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
env_path = os.path.join(project_root, ".env")
load_dotenv(env_path)

DATABASE_URL = os.getenv("DATABASE_URL")

print(f"--- DATABASE CONNECTION TEST ---")
print(f"Project Root: {project_root}")
print(f"Reading .env from: {env_path}")
print(f"Connecting to: {DATABASE_URL}")

if not DATABASE_URL:
    print("ERROR: DATABASE_URL not found in .env file!")
    sys.exit(1)

try:
    engine = create_engine(DATABASE_URL)
    with engine.connect() as conn:
        result = conn.execute(text("SELECT version();"))
        version = result.fetchone()[0]
        print(f"✅ SUCCESS! Connected to PostgreSQL.")
        print(f"PostgreSQL Version: {version}")
        
        # Check for vector extension
        res_vector = conn.execute(text("SELECT * FROM pg_extension WHERE extname = 'vector';"))
        if res_vector.fetchone():
            print("✅ pgvector extension is INSTALLED.")
        else:
            print("❌ pgvector extension is MISSING.")
            
except Exception as e:
    print(f"❌ CONNECTION FAILED!")
    print(f"Error: {str(e)}")
    sys.exit(1)
