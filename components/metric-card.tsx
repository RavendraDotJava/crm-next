import { TrendingDown, TrendingUp, BarChart3 } from 'lucide-react';
import { Card } from '@/components/ui/card';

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
    <Card className="p-6 bg-white border-none shadow-sm">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
            {label}
          </p>
          <p className="text-3xl font-bold text-foreground mt-2">
            {value}
          </p>
          {subtext && (
            <p className="text-xs text-muted-foreground mt-2">{subtext}</p>
          )}
        </div>
        <div className="text-primary opacity-30">
          {icon || <BarChart3 className="w-6 h-6" />}
        </div>
      </div>
      <div className="flex items-center gap-1 mt-4">
        {isPositive ? (
          <TrendingUp className="w-4 h-4 text-emerald-500" />
        ) : (
          <TrendingDown className="w-4 h-4 text-red-500" />
        )}
        <span
          className={`text-sm font-medium ${
            isPositive ? 'text-emerald-500' : 'text-red-500'
          }`}
        >
          {isPositive ? '+' : ''}{change}%
        </span>
        <span className="text-xs text-muted-foreground">{changeLabel}</span>
      </div>
    </Card>
  );
}
