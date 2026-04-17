/** Format USD for dashboards; uses K/M suffixes for large values. */
export function formatUsd(amount: number): string {
  const n = Math.abs(amount);
  if (n >= 1_000_000) return `$${(amount / 1_000_000).toFixed(2)}M`;
  if (n >= 10_000) return `$${(amount / 1000).toFixed(1)}K`;
  if (n >= 1000) return `$${(amount / 1000).toFixed(2)}K`;
  return `$${amount.toLocaleString(undefined, { maximumFractionDigits: 0 })}`;
}
