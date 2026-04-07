"""
Background scheduler que fetchea datos cada N minutos y los persiste en SQLite.
"""
import logging
from datetime import datetime

from apscheduler.schedulers.asyncio import AsyncIOScheduler
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import settings
from app.database import AsyncSessionLocal
from app.models import PriceRecord
from app.services import bluelytics, cryptoya, byma
from app.services.cache import purge_expired

logger = logging.getLogger(__name__)

scheduler = AsyncIOScheduler()


async def _save_dolar(db: AsyncSession) -> None:
    try:
        response = await bluelytics.fetch_dolar()
        for rate in response.rates:
            db.add(PriceRecord(
                asset_type="dolar",
                symbol=rate.symbol,
                buy=rate.buy,
                sell=rate.sell,
                variation=rate.variation,
                recorded_at=datetime.utcnow(),
            ))
    except Exception as e:
        logger.error(f"Error fetching dolar: {e}")


async def _save_crypto(db: AsyncSession) -> None:
    try:
        response = await cryptoya.fetch_crypto()
        for rate in response.rates:
            db.add(PriceRecord(
                asset_type="crypto",
                symbol=rate.symbol,
                price=rate.price_ars,
                variation=rate.variation,
                recorded_at=datetime.utcnow(),
            ))
    except Exception as e:
        logger.error(f"Error fetching crypto: {e}")


async def _save_stocks(db: AsyncSession) -> None:
    try:
        response = await byma.fetch_stocks()
        for stock in response.stocks:
            db.add(PriceRecord(
                asset_type="stock",
                symbol=stock.symbol,
                price=stock.price,
                variation=stock.variation,
                recorded_at=datetime.utcnow(),
            ))
    except Exception as e:
        logger.error(f"Error fetching stocks: {e}")


async def fetch_and_store_all() -> None:
    logger.info("Running scheduled fetch...")
    async with AsyncSessionLocal() as db:
        await _save_dolar(db)
        await _save_crypto(db)
        await _save_stocks(db)
        await db.commit()
        await purge_expired(db)
    logger.info("Scheduled fetch complete.")


def start_scheduler() -> None:
    scheduler.add_job(
        fetch_and_store_all,
        "interval",
        minutes=settings.fetch_interval_minutes,
        id="fetch_all",
        replace_existing=True,
    )
    scheduler.start()
    logger.info(f"Scheduler started — interval: {settings.fetch_interval_minutes}min")


def stop_scheduler() -> None:
    scheduler.shutdown()
