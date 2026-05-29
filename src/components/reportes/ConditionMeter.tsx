'use client';

import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

const NIVELES = [
  { v: 1, label: 'Crítico' },
  { v: 2, label: 'Deficiente' },
  { v: 3, label: 'Regular' },
  { v: 4, label: 'Bueno' },
  { v: 5, label: 'Óptimo' },
] as const;

interface ConditionMeterProps {
  id: string;
  label: string;
  icon?: LucideIcon;
  value: number;
  onChange: (value: number) => void;
  /** 'condicion' aplica rampa rojo→ámbar→verde; 'escala' usa el color primario. */
  variant?: 'condicion' | 'escala';
  /** Etiqueta personalizada del extremo bajo/alto para variante 'escala'. */
  hint?: string;
}

function severityClass(value: number): string {
  if (value <= 2) return 'bg-destructive';
  if (value === 3) return 'bg-amber-500';
  return 'bg-emerald-500';
}

export function ConditionMeter({
  id,
  label,
  icon: Icon,
  value,
  onChange,
  variant = 'condicion',
  hint,
}: ConditionMeterProps) {
  const evaluado = value > 0;
  const filledClass = variant === 'escala' ? 'bg-primary' : severityClass(value);
  const estadoLabel = evaluado
    ? variant === 'escala'
      ? `Nivel ${value}`
      : NIVELES[value - 1].label
    : 'sin evaluar';

  return (
    <div
      className={cn(
        'border-l-2 border bg-card p-3 transition-colors',
        evaluado ? 'border-l-primary' : 'border-l-transparent',
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {Icon && <Icon className="h-4 w-4 shrink-0 text-muted-foreground" />}
          <span className="text-sm font-medium">{label}</span>
        </div>
        <span
          className={cn(
            'label-tech shrink-0',
            evaluado ? 'text-foreground' : 'text-muted-foreground/60',
          )}
        >
          {estadoLabel}
        </span>
      </div>

      <div className="mt-2.5 flex gap-1" role="group" aria-label={label}>
        {NIVELES.map((n) => (
          <button
            key={n.v}
            id={`${id}-${n.v}`}
            type="button"
            onClick={() => onChange(value === n.v ? 0 : n.v)}
            aria-label={`${label}: ${variant === 'escala' ? `nivel ${n.v}` : n.label}`}
            aria-pressed={n.v === value}
            className={cn(
              'h-2.5 flex-1 rounded-[2px] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring',
              n.v <= value ? filledClass : 'bg-muted hover:bg-muted-foreground/30',
            )}
          />
        ))}
      </div>

      {hint && <p className="mt-1.5 font-mono text-[0.65rem] text-muted-foreground">{hint}</p>}
    </div>
  );
}
