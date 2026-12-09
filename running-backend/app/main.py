from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from api.routes import events, races, checkpoints, categories, items
from core.config import ALLOWED_ORIGINS

app = FastAPI(title="Running Logistics API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
def healthcheck():
    return {"status": "ok"}

app.include_router(events.router)
app.include_router(races.router)
app.include_router(checkpoints.router)
app.include_router(categories.router)
app.include_router(items.router)
