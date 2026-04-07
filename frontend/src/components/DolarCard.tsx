import type { DolarRate } from '../types';
import VariationBadge from './VariationBadge';

const LABELS: Record<string, string> = {
  oficial: 'Oficial',
  blue: 'Blue',
  mep: 'MEP',
  ccl: 'CCL',
  oficial_euro: 'Oficial €',
  blue_euro: 'Blue €',
};

interface Props {
  rate: DolarRate;
}

export default function DolarCard({ rate }: Props) {
  const label = LABELS[rate.symbol] ?? rate.symbol.toUpperCase();

  return (
    <div className="bg-gray-800 rounded-xl p-4 border border-gray-700 hover:border-blue-500/50 transition-colors">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
          USD {label}
        </span>
        <VariationBadge value={rate.variation} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <p className="text-xs text-gray-500 mb-0.5">Compra</p>
          <p className="text-lg font-bold text-white">
            {rate.buy !== null ? `$${rate.buy.toLocaleString('es-AR')}` : '—'}
          </p>
        </div>
        <div>
          <p className="text-xs text-gray-500 mb-0.5">Venta</p>
          <p className="text-lg font-bold text-blue-400">
            {rate.sell !== null ? `$${rate.sell.toLocaleString('es-AR')}` : '—'}
          </p>
        </div>
      </div>
    </div>
  );
}
