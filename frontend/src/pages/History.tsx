import { useState } from 'react';
import PriceChart from '../components/PriceChart';
import SectionHeader from '../components/SectionHeader';
import { useDolarHistory } from '../hooks/useDolar';
import { useCryptoHistory } from '../hooks/useCrypto';
import { useStockHistory } from '../hooks/useStocks';

type AssetType = 'dolar' | 'crypto' | 'stock';

const DOLAR_SYMBOLS = ['blue', 'oficial', 'mep', 'ccl'];
const CRYPTO_SYMBOLS = ['BTC', 'ETH', 'USDT', 'SOL', 'BNB'];
const STOCK_SYMBOLS = ['GGAL', 'YPF', 'PAMP', 'TXAR', 'BMA', 'LOMA', 'TECO2', 'ALUA'];

function DolarHistory({ symbol }: { symbol: string }) {
  const { data, loading } = useDolarHistory(symbol, 200);
  if (loading) return <p className="text-sm text-gray-500">Cargando...</p>;
  if (!data || data.points.length === 0)
    return <p className="text-sm text-gray-500">Sin datos históricos</p>;
  return (
    <div className="space-y-4">
      <PriceChart points={data.points} dataKey="sell" color="#3b82f6" label="Venta" />
      <PriceChart points={data.points} dataKey="buy" color="#10b981" label="Compra" />
    </div>
  );
}

function CryptoHistory({ symbol }: { symbol: string }) {
  const { data, loading } = useCryptoHistory(symbol, 200);
  if (loading) return <p className="text-sm text-gray-500">Cargando...</p>;
  if (!data || data.points.length === 0)
    return <p className="text-sm text-gray-500">Sin datos históricos</p>;
  return <PriceChart points={data.points} dataKey="price" color="#f59e0b" label="Precio ARS" />;
}

function StockHistory({ symbol }: { symbol: string }) {
  const { data, loading } = useStockHistory(symbol, 200);
  if (loading) return <p className="text-sm text-gray-500">Cargando...</p>;
  if (!data || data.points.length === 0)
    return <p className="text-sm text-gray-500">Sin datos históricos</p>;
  return <PriceChart points={data.points} dataKey="price" color="#a78bfa" label="Precio" />;
}

export default function History() {
  const [assetType, setAssetType] = useState<AssetType>('dolar');
  const [symbol, setSymbol] = useState('blue');

  const symbolOptions =
    assetType === 'dolar'
      ? DOLAR_SYMBOLS
      : assetType === 'crypto'
      ? CRYPTO_SYMBOLS
      : STOCK_SYMBOLS;

  function handleTypeChange(t: AssetType) {
    setAssetType(t);
    setSymbol(
      t === 'dolar' ? 'blue' : t === 'crypto' ? 'BTC' : 'GGAL'
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <SectionHeader
        title="Historial de Precios"
        subtitle="Evolución histórica almacenada en la base de datos local"
      />

      {/* Controles */}
      <div className="flex flex-wrap gap-3 mb-6">
        <div className="flex rounded-lg overflow-hidden border border-gray-700">
          {(['dolar', 'crypto', 'stock'] as AssetType[]).map((t) => (
            <button
              key={t}
              onClick={() => handleTypeChange(t)}
              className={`px-4 py-2 text-sm font-medium transition-colors ${
                assetType === t
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-800 text-gray-400 hover:text-white'
              }`}
            >
              {t === 'dolar' ? 'Dólar' : t === 'crypto' ? 'Crypto' : 'Acciones'}
            </button>
          ))}
        </div>

        <select
          value={symbol}
          onChange={(e) => setSymbol(e.target.value)}
          className="bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
        >
          {symbolOptions.map((s) => (
            <option key={s} value={s}>{s.toUpperCase()}</option>
          ))}
        </select>
      </div>

      {/* Gráfico */}
      <div className="bg-gray-800 rounded-xl border border-gray-700 p-5">
        <h3 className="text-sm font-semibold text-gray-300 mb-4">
          {assetType === 'dolar' ? 'USD ' : assetType === 'crypto' ? '' : ''}{symbol.toUpperCase()}
        </h3>
        {assetType === 'dolar' && <DolarHistory symbol={symbol} />}
        {assetType === 'crypto' && <CryptoHistory symbol={symbol} />}
        {assetType === 'stock' && <StockHistory symbol={symbol} />}
      </div>
    </div>
  );
}
