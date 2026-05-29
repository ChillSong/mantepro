import { Card, CardContent } from '@/components/ui/card';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StatsCardProps {
  title: string;
  value: number | string;
  description?: string;
  icon: LucideIcon;
  iconColor?: string;
  trend?: {
    value: number;
    label: string;
    positive?: boolean;
  };
}

export function StatsCard({
  title,
  value,
  description,
  icon: Icon,
  iconColor = 'text-primary',
  trend,
}: StatsCardProps) {
  return (
    <Card className="relative overflow-hidden border-l-2 border-l-primary py-5">
      <CardContent className="px-5">
        <div className="flex items-start justify-between">
          <p className="label-tech text-muted-foreground">{title}</p>
          <Icon className={cn('h-4 w-4 shrink-0', iconColor)} />
        </div>
        <p className="mt-3 font-mono text-4xl font-semibold tabular-nums leading-none tracking-tight">
          {value}
        </p>
        {description && (
          <p className="mt-2 text-xs text-muted-foreground">{description}</p>
        )}
        {trend && (
          <p
            className={cn(
              'mt-2 font-mono text-xs font-medium',
              trend.positive !== false
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-destructive',
            )}
          >
            {trend.value > 0 ? '+' : ''}
            {trend.value}% {trend.label}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
