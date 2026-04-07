import json
from datetime import datetime, timedelta

from sqlalchemy import select, delete
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import CacheEntry


async def get_cached(db: AsyncSession, key: str) -> dict | None:
    now = datetime.utcnow()
    result = await db.execute(
        select(CacheEntry).where(CacheEntry.key == key, CacheEntry.expires_at > now)
    )
    entry = result.scalar_one_or_none()
    if entry:
        return json.loads(entry.data)
    return None


async def set_cached(db: AsyncSession, key: str, data: dict, ttl_seconds: int = 300) -> None:
    expires_at = datetime.utcnow() + timedelta(seconds=ttl_seconds)
    entry = CacheEntry(key=key, data=json.dumps(data), expires_at=expires_at)
    await db.merge(entry)
    await db.commit()


async def purge_expired(db: AsyncSession) -> None:
    await db.execute(delete(CacheEntry).where(CacheEntry.expires_at <= datetime.utcnow()))
    await db.commit()
