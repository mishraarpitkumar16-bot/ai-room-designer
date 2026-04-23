# 🚀 Super Simple Launch & Testing Guide

## 1. Requirement: One-time setup
Pehle check karo ki aapne dependencies install ki hain:
```bash
# Backend dependencies
cd backend && pip install -r requirements.txt

# ML Service dependencies
cd ../ml-service && pip install -r requirements.txt

# Frontend dependencies
cd ../frontend && npm install
```

## 2. Launch the Project (4 Open Terminals)

**Terminal 1 — Database & Infrastructure 🛠️**
```bash
docker compose up -d
# (If 'docker compose' fails, try 'docker-compose up -d')
```

**Terminal 2 — Backend Engine ⚙️**
*(Don't run individual files with python3)*
```bash
cd backend
pip3 install -r requirements.txt
python3 -m uvicorn main:app --reload --port 8005
```

**Terminal 3 — ML Service Worker 🧠**
```bash
cd ml-service
pip3 install -r requirements.txt
python3 -m celery -A worker.celery_app worker --loglevel=info
```

**Terminal 4 — Frontend UI 🎨**
```bash
cd frontend
npm run dev
```

---

## 3. How to Test (Is everything working?) ✅

Check these 3 indicators:

1. **Backend Health:** Go to `http://localhost:8000/docs`. Agar page open ho jaye, Backend is UP.
2. **Frontend UI:** Go to `http://localhost:3000`. Agar interface dikhe, Frontend is UP.
3. **Automated Final Regression:** Run this in your main directory:
   ```bash
   make test-all
   ```

## ⚠️ Important Troubleshooting
- **ModuleNotFoundError?** Iska matlab humne `pip install -r requirements.txt` nahi kiya hai, ya phir hamara Terminal sahi environment mein nahi hai.
- **Why my Python commands failed?** Aap individual files (jaise `history.py`) ko manually run nahi kar sakte. Unhe `uvicorn` (Step 2) automatically connect kar leta hai.
