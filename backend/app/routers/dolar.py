from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models import PriceRecord
from app.schemas import DolarResponse, HistoryResponse, HistoryPoint
from app.services import bluelytics
from app.services.cache import get_cached, set_cached

router = APIRouter(prefix="/dolar", tags=["dolar"])

CACHE_TTL = 180  # 3 minutos


@router.get("/latest", response_model=DolarResponse)
async def get_dolar_latest(db: AsyncSession = Depends(get_db)):
    cached = await get_cached(db, "dolar:latest")
    if cached:
        return DolarResponse(**cached)

    try:
        result = await bluelytics.fetch_dolar()
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Error obteniendo cotización: {e}")

    await set_cached(db, "dolar:latest", result.model_dump(), ttl_seconds=CACHE_TTL)
    return result


@router.get("/history/{symbol}", response_model=HistoryResponse)
async def get_dolar_history(
    symbol: str,
    limit: int = 100,
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(PriceRecord)
        .where(PriceRecord.asset_type == "dolar", PriceRecord.symbol == symbol)
        .order_by(PriceRecord.recorded_at.desc())
        .limit(limit)
    )
    records = result.scalars().all()
    points = [
        HistoryPoint(
            recorded_at=r.recorded_at,
            buy=r.buy,
            sell=r.sell,
            variation=r.variation,
        )
        for r in reversed(records)
    ]
    return HistoryResponse(asset_type="dolar", symbol=symbol, points=points)
