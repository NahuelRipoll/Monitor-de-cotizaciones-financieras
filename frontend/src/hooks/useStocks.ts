import { useState, useEffect, useCallback } from 'react';
import { getStocksLatest, getStockHistory } from '../api/client';
import type { StockResponse, HistoryResponse } from '../types';

export function useStocks(refreshInterval = 120_000) {
  const [data, setData] = useState<StockResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    try {
      const result = await getStocksLatest();
      setData(result);
      setError(null);
    } catch {
      setError('Error al obtener cotizaciones de acciones');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetch();
    const id = setInterval(fetch, refreshInterval);
    return () => clearInterval(id);
  }, [fetch, refreshInterval]);

  return { data, loading, error, refresh: fetch };
}

export function useStockHistory(symbol: string, limit = 100) {
  const [data, setData] = useState<HistoryResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getStockHistory(symbol, limit)
      .then(setData)
      .finally(() => setLoading(false));
  }, [symbol, limit]);

  return { data, loading };
}
