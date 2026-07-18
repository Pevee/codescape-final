import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .database import Base, engine
from .routers import auth_router, worlds, progress, ranking, profile, ai_help
from .seed import seed_database

Base.metadata.create_all(bind=engine)
seed_database()

app = FastAPI(title="CodeEscape AI API", version="1.0.0")

replit_domains = os.environ.get("REPLIT_DOMAINS", "")
allowed_origins = []
for domain in replit_domains.split(","):
    domain = domain.strip()
    if domain:
        allowed_origins.append(f"https://{domain}")
        allowed_origins.append(f"http://{domain}")

allowed_origins += [
    "http://localhost",
    "http://localhost:80",
    "http://localhost:19024",
    "http://localhost:5173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins if allowed_origins else ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router.router)
app.include_router(worlds.router)
app.include_router(progress.router)
app.include_router(ranking.router)
app.include_router(profile.router)
app.include_router(ai_help.router)


@app.get("/api/healthz")
def health_check():
    return {"status": "ok"}
