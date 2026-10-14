"""Start PlacementOS locally with SQLite and without an auto-reload worker."""
from pathlib import Path
import os
import sys

BACKEND_DIR = Path(__file__).resolve().parent
PROJECT_DIR = BACKEND_DIR.parent
if str(PROJECT_DIR) not in sys.path:
    sys.path.insert(0, str(PROJECT_DIR))
os.environ['DATABASE_URL'] = 'sqlite:///local'
os.environ['DATABASE_PATH'] = str(BACKEND_DIR / 'placementos.local.db')
os.environ.setdefault('ALLOWED_ORIGINS', 'http://127.0.0.1:5173,http://localhost:5173')
os.environ.setdefault('FRONTEND_URL', 'http://127.0.0.1:5173')

import uvicorn

uvicorn.run('backend.app.main:app', host='0.0.0.0', port=8000, reload=False)
