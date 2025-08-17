# middleware.py
from fastapi.middleware.cors import CORSMiddleware

def setup_cors(app):
    origins = [
        "http://localhost:3000",   # React dev server
        "http://localhost:5173",   # Vite dev server
        "http://localhost:8000",   # FastAPI backend itself (for debugging)
        "chrome-extension://*",    # Extensions during dev
    ]

    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],  # change to `origins` if you want restrictions
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )
