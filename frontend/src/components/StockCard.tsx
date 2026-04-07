import type { StockRate } from '../types';
import VariationBadge from './VariationBadge';

interface Props {
  stock: StockRate;
}

export default function StockCard({ stock }: Props) {
  return (
    <div className="bg-gray-800 rounded-xl p-4 border border-gray-700 hover:border-purple-500/50 transition-colors">
      <div className="flex items-center justify-between mb-1">
        <span className="text-sm font-bold text-white">{stock.symbol}</span>
        <VariationBadge value={stock.variation} />
      </div>
      <p className="text-xs text-gray-500 mb-2 truncate">{stock.name}</p>
      <p className="text-xl font-bold text-purple-300">
        ${stock.price.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
      </p>
    </div>
  );
}
