import { TrendingDown, TrendingUp, BarChart3 } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface MetricCardProps {
  label: string;
  value: string | number;
  change: number;
  changeLabel: string;
  icon?: React.ReactNode;
  subtext?: string;
}

export function MetricCard({
  label,
  value,
  change,
  changeLabel,
  icon,
  subtext,
}: MetricCardProps) {
  const isPositive = change >= 0;

  return (
    <Card className="group relative overflow-hidden border-border/60 bg-card p-6 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-black/[0.06] motion-reduce:hover:translate-y-0 dark:hover:shadow-black/25">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-8 -top-8 size-32 rounded-full bg-gradient-to-br from-primary/10 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
      />
      <div className="relative flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{label}</p>
          <p className="mt-2 text-3xl font-semibold tabular-nums tracking-tight text-foreground">{value}</p>
          {subtext ? <p className="mt-2 text-xs leading-snug text-muted-foreground">{subtext}</p> : null}
        </div>
        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary transition-transform duration-300 group-hover:scale-105 motion-reduce:group-hover:scale-100">
          {icon || <BarChart3 className="size-5" />}
        </div>
      </div>
      <div className="relative mt-5 flex flex-wrap items-center gap-1.5 border-t border-border/50 pt-4">
        {isPositive ? (
          <TrendingUp className="size-4 text-emerald-600 dark:text-emerald-400" />
        ) : (
          <TrendingDown className="size-4 text-red-600 dark:text-red-400" />
        )}
        <span
          className={cn(
            'text-sm font-semibold tabular-nums',
            isPositive ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400',
          )}
        >
          {isPositive ? '+' : ''}
          {change}%
        </span>
        <span className="text-xs text-muted-foreground">{changeLabel}</span>
      </div>
    </Card>
  );
}
