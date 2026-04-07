from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import init_db
from app.routers import dolar, crypto, stocks, alerts
from app.tasks.scheduler import start_scheduler, stop_scheduler, fetch_and_store_all


@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_db()
    await fetch_and_store_all()  # fetch inicial al arrancar
    start_scheduler()
    yield
    stop_scheduler()


app = FastAPI(
    title="Monitor de Cotizaciones Financieras",
    description="API REST para dólar, cripto y acciones argentinas en tiempo real.",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(dolar.router, prefix="/api/v1")
app.include_router(crypto.router, prefix="/api/v1")
app.include_router(stocks.router, prefix="/api/v1")
app.include_router(alerts.router, prefix="/api/v1")


@app.get("/health")
async def health():
    return {"status": "ok"}
