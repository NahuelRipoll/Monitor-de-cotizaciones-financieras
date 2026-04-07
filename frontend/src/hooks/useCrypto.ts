import { useState, useEffect, useCallback } from 'react';
import { getCryptoLatest, getCryptoHistory } from '../api/client';
import type { CryptoResponse, HistoryResponse } from '../types';

export function useCrypto(refreshInterval = 60_000) {
  const [data, setData] = useState<CryptoResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    try {
      const result = await getCryptoLatest();
      setData(result);
      setError(null);
    } catch {
      setError('Error al obtener cotizaciones de crypto');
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

export function useCryptoHistory(symbol: string, limit = 100) {
  const [data, setData] = useState<HistoryResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getCryptoHistory(symbol, limit)
      .then(setData)
      .finally(() => setLoading(false));
  }, [symbol, limit]);

  return { data, loading };
}
