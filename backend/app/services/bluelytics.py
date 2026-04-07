"""
Integración con Bluelytics API para cotizaciones del dólar.
Endpoint: https://api.bluelytics.com.ar/v2/latest
"""
from datetime import datetime

import httpx

from app.schemas import DolarRate, DolarResponse

BLUELYTICS_URL = "https://api.bluelytics.com.ar/v2/latest"

SYMBOL_MAP = {
    "oficial": "oficial",
    "blue": "blue",
    "oficial_euro": "oficial_euro",
    "blue_euro": "blue_euro",
}


async def fetch_dolar() -> DolarResponse:
    async with httpx.AsyncClient(timeout=10) as client:
        response = await client.get(BLUELYTICS_URL)
        response.raise_for_status()
        data = response.json()

    now = datetime.utcnow().isoformat()
    rates: list[DolarRate] = []

    for key, label in [
        ("oficial", "Oficial"),
        ("blue", "Blue"),
        ("oficial_euro", "Oficial Euro"),
        ("blue_euro", "Blue Euro"),
    ]:
        if key in data:
            entry = data[key]
            rates.append(DolarRate(
                symbol=key,
                buy=entry.get("value_buy"),
                sell=entry.get("value_sell"),
                variation=entry.get("variation"),
                updated_at=data.get("last_update", now),
            ))

    # MEP y CCL desde endpoint evolution si están disponibles en la respuesta
    for key in ["mep", "ccl"]:
        if key in data:
            entry = data[key]
            rates.append(DolarRate(
                symbol=key,
                buy=entry.get("value_buy"),
                sell=entry.get("value_sell"),
                variation=entry.get("variation"),
                updated_at=data.get("last_update", now),
            ))

    return DolarResponse(rates=rates, source="bluelytics.com.ar")


async def fetch_dolar_evolucion() -> dict:
    """Obtiene la evolución histórica del dólar (últimos 30 días)."""
    async with httpx.AsyncClient(timeout=15) as client:
        response = await client.get("https://api.bluelytics.com.ar/v2/evolution.json")
        response.raise_for_status()
        return response.json()
