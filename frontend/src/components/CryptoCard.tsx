import type { CryptoRate } from '../types';
import VariationBadge from './VariationBadge';

const ICONS: Record<string, string> = {
  BTC: '₿',
  ETH: 'Ξ',
  USDT: '₮',
  SOL: '◎',
  BNB: 'B',
};

interface Props {
  rate: CryptoRate;
}

export default function CryptoCard({ rate }: Props) {
  const icon = ICONS[rate.symbol] ?? rate.symbol[0];

  return (
    <div className="bg-gray-800 rounded-xl p-4 border border-gray-700 hover:border-yellow-500/50 transition-colors">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="w-7 h-7 rounded-full bg-yellow-900/50 text-yellow-400 flex items-center justify-center text-sm font-bold">
            {icon}
          </span>
          <span className="text-sm font-semibold text-white">{rate.symbol}</span>
        </div>
        <VariationBadge value={rate.variation} />
      </div>
      <p className="text-xl font-bold text-white">
        ${rate.price_ars.toLocaleString('es-AR', { maximumFractionDigits: 0 })}
      </p>
      <p className="text-xs text-gray-500 mt-0.5">ARS</p>
    </div>
  );
}
