import axios from 'axios';
import type {
  DolarResponse,
  CryptoResponse,
  StockResponse,
  HistoryResponse,
  Alert,
  AlertCreate,
} from '../types';

const BASE_URL = import.meta.env.VITE_API_URL ?? '/api/v1';

const api = axios.create({ baseURL: BASE_URL });

// --- Dólar ---
export const getDolarLatest = (): Promise<DolarResponse> =>
  api.get('/dolar/latest').then((r) => r.data);

export const getDolarHistory = (symbol: string, limit = 100): Promise<HistoryResponse> =>
  api.get(`/dolar/history/${symbol}`, { params: { limit } }).then((r) => r.data);

// --- Crypto ---
export const getCryptoLatest = (): Promise<CryptoResponse> =>
  api.get('/crypto/latest').then((r) => r.data);

export const getCryptoHistory = (symbol: string, limit = 100): Promise<HistoryResponse> =>
  api.get(`/crypto/history/${symbol}`, { params: { limit } }).then((r) => r.data);

// --- Stocks ---
export const getStocksLatest = (): Promise<StockResponse> =>
  api.get('/stocks/latest').then((r) => r.data);

export const getStockHistory = (symbol: string, limit = 100): Promise<HistoryResponse> =>
  api.get(`/stocks/history/${symbol}`, { params: { limit } }).then((r) => r.data);

// --- Alertas ---
export const getAlerts = (): Promise<Alert[]> =>
  api.get('/alerts/').then((r) => r.data);

export const createAlert = (payload: AlertCreate): Promise<Alert> =>
  api.post('/alerts/', payload).then((r) => r.data);

export const deleteAlert = (id: number): Promise<void> =>
  api.delete(`/alerts/${id}`);

export const toggleAlert = (id: number): Promise<Alert> =>
  api.patch(`/alerts/${id}/toggle`).then((r) => r.data);
