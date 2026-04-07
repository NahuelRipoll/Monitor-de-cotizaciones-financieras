from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models import PriceRecord
from app.schemas import CryptoResponse, HistoryResponse, HistoryPoint
from app.services import cryptoya
from app.services.cache import get_cached, set_cached

router = APIRouter(prefix="/crypto", tags=["crypto"])

CACHE_TTL = 120  # 2 minutos


@router.get("/latest", response_model=CryptoResponse)
async def get_crypto_latest(db: AsyncSession = Depends(get_db)):
    cached = await get_cached(db, "crypto:latest")
    if cached:
        return CryptoResponse(**cached)

    try:
        result = await cryptoya.fetch_crypto()
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Error obteniendo crypto: {e}")

    await set_cached(db, "crypto:latest", result.model_dump(), ttl_seconds=CACHE_TTL)
    return result


@router.get("/history/{symbol}", response_model=HistoryResponse)
async def get_crypto_history(
    symbol: str,
    limit: int = 100,
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(PriceRecord)
        .where(PriceRecord.asset_type == "crypto", PriceRecord.symbol == symbol.upper())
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
    return HistoryResponse(asset_type="crypto", symbol=symbol.upper(), points=points)
