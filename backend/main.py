import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from database import Base, engine
from routes.orders import router as order_router

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="BolKe Lo API",
    description="Voice-first grocery ordering platform",
    version="1.0.0"
)

frontend_url = os.getenv("FRONTEND_URL", "")

allowed_origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173"
]

if frontend_url:
    allowed_origins.append(frontend_url)

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

app.include_router(order_router)


@app.get("/")
def home():
    return {
        "message": "Welcome to BolKe Lo API",
        "status": "Running"
    }


@app.get("/health")
def health():
    return {"status": "healthy"}