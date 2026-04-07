import { useState, useEffect, useCallback } from 'react';
import { getDolarLatest, getDolarHistory } from '../api/client';
import type { DolarResponse, HistoryResponse } from '../types';

export function useDolar(refreshInterval = 60_000) {
  const [data, setData] = useState<DolarResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    try {
      const result = await getDolarLatest();
      setData(result);
      setError(null);
    } catch {
      setError('Error al obtener cotizaciones del dólar');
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

export function useDolarHistory(symbol: string, limit = 100) {
  const [data, setData] = useState<HistoryResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDolarHistory(symbol, limit)
      .then(setData)
      .finally(() => setLoading(false));
  }, [symbol, limit]);

  return { data, loading };
}
