import { CheckCircle2, XCircle, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

type EvaluacionRecord = Record<string, number | boolean>;

interface EvaluacionChecklistProps {
  evaluacion: EvaluacionRecord | null;
}

const LABELS: Record<string, string> = {
  limpieza: 'Limpieza',
  mobiliario: 'Mobiliario',
  pantalla: 'Pantalla',
  pizarron: 'Pizarrón',
  bote_basura: 'Bote de basura',
  nivel_uso_bote: 'Nivel de uso del bote',
  limpieza_general: 'Limpieza general',
  estado_sanitarios: 'Estado de sanitarios',
  papel_higienico: 'Papel higiénico',
  jabon: 'Jabón',
  toallas_papel: 'Toallas de papel',
  botes_basura: 'Botes de basura',
  funcionamiento_llaves: 'Llaves en mal estado',
  estado_jardineria: 'Estado de jardinería',
  mobiliario_exterior: 'Mobiliario exterior',
  iluminacion: 'Iluminación',
  accesibilidad: 'Accesibilidad',
};

const NIVELES = ['Crítico', 'Deficiente', 'Regular', 'Bueno', 'Óptimo'];

function prettify(key: string): string {
  return LABELS[key] ?? key.replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase());
}

function severityClass(value: number): string {
  if (value <= 2) return 'bg-destructive';
  if (value === 3) return 'bg-amber-500';
  return 'bg-emerald-500';
}

/** Barra de 5 segmentos de solo lectura, espejo del control de captura. */
function ReadMeter({ value, variant }: { value: number; variant: 'condicion' | 'escala' }) {
  const filled = variant === 'escala' ? 'bg-primary' : severityClass(value);
  return (
    <div className="flex w-28 gap-1">
      {[1, 2, 3, 4, 5].map((s) => (
        <span
          key={s}
          className={cn('h-2.5 flex-1 rounded-[2px]', s <= value ? filled : 'bg-muted')}
        />
      ))}
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b py-2.5 last:border-0">
      <span className="text-sm">{label}</span>
      <div className="flex items-center gap-2">{children}</div>
    </div>
  );
}

export function EvaluacionChecklist({ evaluacion }: EvaluacionChecklistProps) {
  const entries = evaluacion ? Object.entries(evaluacion) : [];

  if (entries.length === 0) {
    return (
      <div className="flex items-center gap-2 py-4 text-muted-foreground">
        <AlertCircle className="h-4 w-4" />
        <span className="text-sm">Sin evaluación registrada</span>
      </div>
    );
  }

  return (
    <div>
      {entries.map(([key, value]) => {
        const label = prettify(key);

        // Conteo crudo (p. ej. llaves en mal estado)
        if (key === 'funcionamiento_llaves') {
          return (
            <Row key={key} label={label}>
              <span className="font-mono text-sm font-semibold tabular-nums">
                {Number(value)}
              </span>
            </Row>
          );
        }

        // Booleanos heredados
        if (typeof value === 'boolean') {
          return (
            <Row key={key} label={label}>
              {value ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  <span className="label-tech text-emerald-600 dark:text-emerald-400">
                    Funcional
                  </span>
                </>
              ) : (
                <>
                  <XCircle className="h-4 w-4 text-destructive" />
                  <span className="label-tech text-destructive">No funcional</span>
                </>
              )}
            </Row>
          );
        }

        // Escala neutral (nivel de uso) vs condición (severidad)
        const num = Number(value);
        const variant = key === 'nivel_uso_bote' ? 'escala' : 'condicion';
        const estado =
          variant === 'escala'
            ? num > 0
              ? `Nivel ${num}`
              : '—'
            : num > 0
              ? NIVELES[num - 1]
              : 'Sin evaluar';

        return (
          <Row key={key} label={label}>
            <ReadMeter value={num} variant={variant} />
            <span className="label-tech w-20 text-right text-muted-foreground">{estado}</span>
          </Row>
        );
      })}
    </div>
  );
}
