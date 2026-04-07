from datetime import datetime
from sqlalchemy import String, Float, DateTime, Integer, Boolean, func
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class PriceRecord(Base):
    """Historial de precios para cualquier activo."""
    __tablename__ = "price_records"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    asset_type: Mapped[str] = mapped_column(String(20))   # "dolar" | "crypto" | "stock"
    symbol: Mapped[str] = mapped_column(String(20))        # "blue" | "BTC" | "GGAL"
    buy: Mapped[float | None] = mapped_column(Float, nullable=True)
    sell: Mapped[float | None] = mapped_column(Float, nullable=True)
    price: Mapped[float | None] = mapped_column(Float, nullable=True)  # precio único (crypto/acciones)
    variation: Mapped[float | None] = mapped_column(Float, nullable=True)  # % variación diaria
    recorded_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now(), index=True)


class CacheEntry(Base):
    """Cache TTL para evitar llamadas excesivas a APIs externas."""
    __tablename__ = "cache_entries"

    key: Mapped[str] = mapped_column(String(100), primary_key=True)
    data: Mapped[str] = mapped_column(String)  # JSON serializado
    expires_at: Mapped[datetime] = mapped_column(DateTime, index=True)


class Alert(Base):
    """Alertas configurables por el usuario."""
    __tablename__ = "alerts"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    asset_type: Mapped[str] = mapped_column(String(20))
    symbol: Mapped[str] = mapped_column(String(20))
    condition: Mapped[str] = mapped_column(String(10))   # "above" | "below"
    threshold: Mapped[float] = mapped_column(Float)
    active: Mapped[bool] = mapped_column(Boolean, default=True)
    triggered: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
