# Monitor de Cotizaciones Financieras

Dashboard en tiempo real para seguimiento de cotizaciones del dólar, criptomonedas y acciones argentinas. Proyecto de portfolio para Data Analyst.

![Stack](https://img.shields.io/badge/Backend-FastAPI-009688?style=flat-square&logo=fastapi)
![Stack](https://img.shields.io/badge/Frontend-React%20%2B%20TypeScript-3178C6?style=flat-square&logo=react)
![Stack](https://img.shields.io/badge/DB-SQLite-003B57?style=flat-square&logo=sqlite)
![Deploy](https://img.shields.io/badge/Deploy-Railway%20%2B%20Vercel-black?style=flat-square)

## Funcionalidades

- **Dólar** — Oficial, Blue, MEP y CCL con compra/venta y variación diaria
- **Criptomonedas** — BTC, ETH, USDT, SOL y BNB en pesos argentinos vía exchanges locales
- **Acciones** — Panel líder Merval (GGAL, YPF, PAMP, TXAR, BMA, y más)
- **Historial** — Precios guardados en SQLite con gráficos de área interactivos
- **Alertas** — Configuración de umbrales por activo (mayor/menor que precio X)
- **Cache TTL** — Minimiza llamadas a APIs externas (3-5 min según activo)
- **Auto-refresh** — Frontend actualiza datos en segundo plano cada 60-120 segundos

## Stack

| Capa | Tecnología |
|------|-----------|
| Backend | Python 3.11+, FastAPI, SQLAlchemy (async), APScheduler |
| Base de datos | SQLite vía aiosqlite |
| Frontend | React 18, TypeScript, Vite |
| Estilos | Tailwind CSS v4 |
| Gráficos | Recharts |
| HTTP client | Axios |
| Fuentes de datos | Bluelytics API, CriptoYA API, BYMA API |

## Estructura del proyecto

```
.
├── backend/
│   ├── app/
│   │   ├── main.py              # Entry point FastAPI + lifespan
│   │   ├── config.py            # Settings desde .env
│   │   ├── database.py          # Engine async + init_db
│   │   ├── models.py            # PriceRecord, CacheEntry, Alert
│   │   ├── schemas.py           # Pydantic request/response models
│   │   ├── routers/
│   │   │   ├── dolar.py         # GET /api/v1/dolar/latest|history/{symbol}
│   │   │   ├── crypto.py        # GET /api/v1/crypto/latest|history/{symbol}
│   │   │   ├── stocks.py        # GET /api/v1/stocks/latest|history/{symbol}
│   │   │   └── alerts.py        # CRUD /api/v1/alerts/
│   │   ├── services/
│   │   │   ├── bluelytics.py    # Dólar via api.bluelytics.com.ar
│   │   │   ├── cryptoya.py      # Crypto via criptoya.com
│   │   │   ├── byma.py          # Acciones via open.bymadata.com.ar
│   │   │   └── cache.py         # Cache TTL en SQLite
│   │   └── tasks/
│   │       └── scheduler.py     # APScheduler — fetch periódico
│   ├── requirements.txt
│   ├── .env.example
│   └── railway.toml
│
└── frontend/
    ├── src/
    │   ├── api/client.ts        # Axios — todos los endpoints
    │   ├── types/index.ts       # Interfaces TypeScript
    │   ├── hooks/               # useDolar, useCrypto, useStocks
    │   ├── components/
    │   │   ├── Navbar.tsx
    │   │   ├── DolarCard.tsx
    │   │   ├── CryptoCard.tsx
    │   │   ├── StockCard.tsx
    │   │   ├── PriceChart.tsx   # AreaChart reutilizable (Recharts)
    │   │   └── VariationBadge.tsx
    │   └── pages/
    │       ├── Dashboard.tsx    # Vista principal con todos los activos
    │       ├── History.tsx      # Selector + gráficos históricos
    │       └── Alerts.tsx       # CRUD de alertas de precio
    ├── vercel.json
    └── .env.example
```

## Endpoints de la API

```
GET  /health                              → Estado del servidor
GET  /api/v1/dolar/latest                → Cotizaciones dólar actuales
GET  /api/v1/dolar/history/{symbol}      → Historial dólar (blue, oficial, mep, ccl)
GET  /api/v1/crypto/latest               → Cotizaciones crypto actuales
GET  /api/v1/crypto/history/{symbol}     → Historial crypto (BTC, ETH, ...)
GET  /api/v1/stocks/latest               → Cotizaciones acciones actuales
GET  /api/v1/stocks/history/{symbol}     → Historial acción (GGAL, YPF, ...)
GET  /api/v1/alerts/                     → Listar alertas
POST /api/v1/alerts/                     → Crear alerta
DELETE /api/v1/alerts/{id}              → Eliminar alerta
PATCH  /api/v1/alerts/{id}/toggle       → Activar/pausar alerta
```

Documentación interactiva disponible en `/docs` (Swagger UI).

## Correr localmente

### Backend

```bash
cd backend

# Crear entorno virtual (recomendado)
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # Linux/Mac

pip install -r requirements.txt

copy .env.example .env       # Windows
# cp .env.example .env       # Linux/Mac

uvicorn app.main:app --reload
```

El backend arranca en `http://localhost:8000`. Al iniciar hace un fetch inmediato de todos los activos y luego actualiza cada 5 minutos.

### Frontend

```bash
cd frontend

copy .env.example .env.local   # Windows
# cp .env.example .env.local   # Linux/Mac

npm install
npm run dev
```

El frontend arranca en `http://localhost:5173`. El proxy de Vite redirige `/api` al backend automáticamente en desarrollo.

## Variables de entorno

### Backend (`.env`)

| Variable | Default | Descripción |
|----------|---------|-------------|
| `DATABASE_URL` | `sqlite+aiosqlite:///./cotizaciones.db` | URL de la base de datos |
| `CORS_ORIGINS` | `http://localhost:5173` | Orígenes permitidos (separados por coma) |
| `FETCH_INTERVAL_MINUTES` | `5` | Intervalo de actualización automática |

### Frontend (`.env.local`)

| Variable | Descripción |
|----------|-------------|
| `VITE_API_URL` | URL base de la API (ej: `https://tu-app.railway.app/api/v1`) |

## Deploy

### Backend en Railway

1. Crear nuevo proyecto en [railway.app](https://railway.app) desde este repositorio
2. Seleccionar la carpeta `/backend` como root directory
3. Railway detecta automáticamente el `railway.toml` y usa Nixpacks
4. Agregar las variables de entorno en el panel de Railway:
   - `CORS_ORIGINS=https://tu-app.vercel.app`

### Frontend en Vercel

1. Importar el repositorio en [vercel.com](https://vercel.com)
2. Configurar **Root Directory** como `frontend`
3. Agregar variable de entorno:
   - `VITE_API_URL=https://tu-backend.railway.app/api/v1`
4. Vercel detecta Vite automáticamente

## Fuentes de datos

| Fuente | Datos | URL |
|--------|-------|-----|
| Bluelytics | Dólar oficial, blue, MEP, CCL | `api.bluelytics.com.ar/v2/latest` |
| CriptoYA | Crypto en ARS vía exchanges AR | `criptoya.com/api/{coin}/ars` |
| BYMA | Acciones panel Merval | `open.bymadata.com.ar` |
