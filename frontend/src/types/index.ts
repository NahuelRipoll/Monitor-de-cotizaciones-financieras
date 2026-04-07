export interface DolarRate {
  symbol: string;
  buy: number | null;
  sell: number | null;
  variation: number | null;
  updated_at: string;
}

export interface DolarResponse {
  rates: DolarRate[];
  source: string;
}

export interface CryptoRate {
  symbol: string;
  price_ars: number;
  price_usd: number | null;
  variation: number | null;
  updated_at: string;
}

export interface CryptoResponse {
  rates: CryptoRate[];
  source: string;
}

export interface StockRate {
  symbol: string;
  name: string;
  price: number;
  variation: number | null;
  updated_at: string;
}

export interface StockResponse {
  stocks: StockRate[];
  source: string;
}

export interface HistoryPoint {
  recorded_at: string;
  buy?: number | null;
  sell?: number | null;
  price?: number | null;
  variation?: number | null;
}

export interface HistoryResponse {
  asset_type: string;
  symbol: string;
  points: HistoryPoint[];
}

export interface Alert {
  id: number;
  asset_type: string;
  symbol: string;
  condition: 'above' | 'below';
  threshold: number;
  active: boolean;
  triggered: boolean;
  created_at: string;
}

export interface AlertCreate {
  asset_type: string;
  symbol: string;
  condition: 'above' | 'below';
  threshold: number;
}
