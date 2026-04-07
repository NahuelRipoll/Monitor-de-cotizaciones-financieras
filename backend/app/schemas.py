from datetime import datetime
from pydantic import BaseModel


# --- Dólar ---

class DolarRate(BaseModel):
    symbol: str
    buy: float | None
    sell: float | None
    variation: float | None = None
    updated_at: str


class DolarResponse(BaseModel):
    rates: list[DolarRate]
    source: str


# --- Crypto ---

class CryptoRate(BaseModel):
    symbol: str
    price_ars: float
    price_usd: float | None = None
    variation: float | None = None
    updated_at: str


class CryptoResponse(BaseModel):
    rates: list[CryptoRate]
    source: str


# --- Acciones ---

class StockRate(BaseModel):
    symbol: str
    name: str
    price: float
    variation: float | None = None
    updated_at: str


class StockResponse(BaseModel):
    stocks: list[StockRate]
    source: str


# --- Historial ---

class HistoryPoint(BaseModel):
    recorded_at: datetime
    buy: float | None = None
    sell: float | None = None
    price: float | None = None
    variation: float | None = None

    class Config:
        from_attributes = True


class HistoryResponse(BaseModel):
    asset_type: str
    symbol: str
    points: list[HistoryPoint]


# --- Alertas ---

class AlertCreate(BaseModel):
    asset_type: str
    symbol: str
    condition: str   # "above" | "below"
    threshold: float


class AlertRead(BaseModel):
    id: int
    asset_type: str
    symbol: str
    condition: str
    threshold: float
    active: bool
    triggered: bool
    created_at: datetime

    class Config:
        from_attributes = True
