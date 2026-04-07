from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models import PriceRecord
from app.schemas import StockResponse, HistoryResponse, HistoryPoint
from app.services import byma
from app.services.cache import get_cached, set_cached

router = APIRouter(prefix="/stocks", tags=["stocks"])

CACHE_TTL = 300  # 5 minutos (acciones se actualizan menos frecuente)


@router.get("/latest", response_model=StockResponse)
async def get_stocks_latest(db: AsyncSession = Depends(get_db)):
    cached = await get_cached(db, "stocks:latest")
    if cached:
        return StockResponse(**cached)

    try:
        result = await byma.fetch_stocks()
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Error obteniendo acciones: {e}")

    await set_cached(db, "stocks:latest", result.model_dump(), ttl_seconds=CACHE_TTL)
    return result


@router.get("/history/{symbol}", response_model=HistoryResponse)
async def get_stock_history(
    symbol: str,
    limit: int = 100,
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(PriceRecord)
        .where(PriceRecord.asset_type == "stock", PriceRecord.symbol == symbol.upper())
        .order_by(PriceRecord.recorded_at.desc())
        .limit(limit)
    )
    records = result.scalars().all()
    points = [
        HistoryPoint(
            recorded_at=r.recorded_at,
            price=r.price,
            variation=r.variation,
        )
        for r in reversed(records)
    ]
    return HistoryResponse(asset_type="stock", symbol=symbol.upper(), points=points)
