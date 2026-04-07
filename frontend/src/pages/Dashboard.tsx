import { useDolar } from '../hooks/useDolar';
import { useCrypto } from '../hooks/useCrypto';
import { useStocks } from '../hooks/useStocks';
import DolarCard from '../components/DolarCard';
import CryptoCard from '../components/CryptoCard';
import StockCard from '../components/StockCard';
import SectionHeader from '../components/SectionHeader';

function Spinner() {
  return (
    <div className="flex justify-center py-8">
      <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );
}

function ErrorMsg({ msg }: { msg: string }) {
  return (
    <div className="bg-red-900/30 border border-red-800 text-red-400 text-sm rounded-lg p-3">
      {msg}
    </div>
  );
}

function LastUpdate({ source }: { source: string }) {
  return (
    <span className="text-xs text-gray-500">Fuente: {source}</span>
  );
}

export default function Dashboard() {
  const dolar = useDolar();
  const crypto = useCrypto();
  const stocks = useStocks();

  const now = new Date().toLocaleString('es-AR', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">Monitor de Cotizaciones</h1>
        <p className="text-sm text-gray-400 mt-1">Actualizado: {now} · Datos en tiempo real</p>
      </div>

      {/* Dólar */}
      <section>
        <SectionHeader
          title="Dólar"
          subtitle="Cotizaciones del mercado cambiario argentino"
          action={dolar.data && <LastUpdate source={dolar.data.source} />}
        />
        {dolar.loading && <Spinner />}
        {dolar.error && <ErrorMsg msg={dolar.error} />}
        {dolar.data && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {dolar.data.rates.map((rate) => (
              <DolarCard key={rate.symbol} rate={rate} />
            ))}
          </div>
        )}
      </section>

      {/* Crypto */}
      <section>
        <SectionHeader
          title="Criptomonedas"
          subtitle="Precios en ARS vía exchanges argentinos"
          action={crypto.data && <LastUpdate source={crypto.data.source} />}
        />
        {crypto.loading && <Spinner />}
        {crypto.error && <ErrorMsg msg={crypto.error} />}
        {crypto.data && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
            {crypto.data.rates.map((rate) => (
              <CryptoCard key={rate.symbol} rate={rate} />
            ))}
          </div>
        )}
      </section>

      {/* Acciones */}
      <section>
        <SectionHeader
          title="Acciones Argentinas"
          subtitle="Panel líder Merval · BYMA"
          action={stocks.data && <LastUpdate source={stocks.data.source} />}
        />
        {stocks.loading && <Spinner />}
        {stocks.error && <ErrorMsg msg={stocks.error} />}
        {stocks.data && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {stocks.data.stocks.map((stock) => (
              <StockCard key={stock.symbol} stock={stock} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
