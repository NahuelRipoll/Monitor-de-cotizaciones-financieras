"""
Integración con CriptoYA API para cotizaciones de criptomonedas en ARS.
Endpoint: https://criptoya.com/api/{coin}/{fiat}
"""
from datetime import datetime

import httpx

from app.schemas import CryptoRate, CryptoResponse

CRYPTOYA_BASE = "https://criptoya.com/api"

COINS = ["BTC", "ETH", "USDT", "SOL", "BNB"]

# Exchange preferido para precio de referencia (el más líquido en AR)
PREFERRED_EXCHANGES = ["letsbit", "fiwind", "ripio", "satoshitango", "belo"]


def _best_price(exchange_data: dict) -> float | None:
    """Promedia los precios ask de los exchanges disponibles."""
    prices = []
    for ex in PREFERRED_EXCHANGES:
        if ex in exchange_data:
            ask = exchange_data[ex].get("ask") or exchange_data[ex].get("totalAsk")
            if ask:
                prices.append(float(ask))
    if not prices:
        # fallback: cualquier exchange
        for ex_data in exchange_data.values():
            if isinstance(ex_data, dict):
                ask = ex_data.get("ask") or ex_data.get("totalAsk")
                if ask:
                    prices.append(float(ask))
                    break
    return round(sum(prices) / len(prices), 2) if prices else None


async def fetch_crypto() -> CryptoResponse:
    now = datetime.utcnow().isoformat()
    rates: list[CryptoRate] = []

    async with httpx.AsyncClient(timeout=15) as client:
        for coin in COINS:
            try:
                resp = await client.get(f"{CRYPTOYA_BASE}/{coin}/ars")
                if resp.status_code != 200:
                    continue
                data = resp.json()
                price_ars = _best_price(data)
                if price_ars:
                    rates.append(CryptoRate(
                        symbol=coin,
                        price_ars=price_ars,
                        updated_at=now,
                    ))
            except Exception:
                continue

    return CryptoResponse(rates=rates, source="criptoya.com")


async def fetch_crypto_history(coin: str) -> list[dict]:
    """Historial de precios de una cripto (endpoint de criptoya si existe)."""
    async with httpx.AsyncClient(timeout=15) as client:
        try:
            resp = await client.get(f"{CRYPTOYA_BASE}/{coin}/ars/1")
            resp.raise_for_status()
            return resp.json()
        except Exception:
            return []
