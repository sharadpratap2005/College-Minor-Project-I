from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from starlette.middleware.sessions import SessionMiddleware

from . import models  # noqa: F401  (registers tables)
from .config import FRONTEND_ORIGIN, SECRET_KEY
from .database import Base, engine
from .routers import auth, resumes

Base.metadata.create_all(bind=engine)

app = FastAPI(title="ResumeForge API", version="1.0.0")

app.add_middleware(
    SessionMiddleware,
    secret_key=SECRET_KEY,
    session_cookie="resumeforge_session",
    max_age=60 * 60 * 24 * 7,
    same_site="lax",
    https_only=False,
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[FRONTEND_ORIGIN],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(resumes.router)


@app.get("/api/health")
def health():
    return {"status": "ok"}
