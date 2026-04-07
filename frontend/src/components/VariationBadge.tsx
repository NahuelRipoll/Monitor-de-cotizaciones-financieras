interface Props {
  value: number | null;
}

export default function VariationBadge({ value }: Props) {
  if (value === null || value === undefined) return null;
  const positive = value >= 0;
  return (
    <span
      className={`text-xs font-semibold px-1.5 py-0.5 rounded ${
        positive ? 'bg-green-900/50 text-green-400' : 'bg-red-900/50 text-red-400'
      }`}
    >
      {positive ? '+' : ''}
      {value.toFixed(2)}%
    </span>
  );
}
