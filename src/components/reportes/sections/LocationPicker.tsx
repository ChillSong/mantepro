'use client';

import { useState, useEffect } from 'react';
import { MapPin, Check } from 'lucide-react';
import { FormSectionHeader } from '../FormSectionHeader';
import { cn } from '@/lib/utils';
import type { UseFormReturn } from 'react-hook-form';
import type { CategoriaEvaluacion, ReporteFormValues } from '@/lib/validations/reporte.schema';

interface TipoItem {
  id: number;
  nombre: string;
  categoriaEvaluacion: CategoriaEvaluacion;
}

interface GrupoItem {
  id: number;
  nombre: string;
}

interface EspacioItem {
  id: number;
  espacio: string;
  piso: string | null;
}

type Step = 'tipo' | 'grupo' | 'espacio';

interface LocationPickerProps {
  form: UseFormReturn<ReporteFormValues>;
  onCategoriaChange: (cat: CategoriaEvaluacion | null) => void;
}

export function LocationPicker({ form, onCategoriaChange }: LocationPickerProps) {
  const [step, setStep] = useState<Step>('tipo');
  const [tipos, setTipos] = useState<TipoItem[]>([]);
  const [grupos, setGrupos] = useState<GrupoItem[]>([]);
  const [espacios, setEspacios] = useState<EspacioItem[]>([]);
  const [selectedTipo, setSelectedTipo] = useState<TipoItem | null>(null);
  const [selectedGrupo, setSelectedGrupo] = useState<GrupoItem | null>(null);
  const [selectedEspacio, setSelectedEspacio] = useState<EspacioItem | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch('/api/tipos-espacio')
      .then((r) => r.json())
      .then(setTipos);
  }, []);

  function selectTipo(tipo: TipoItem) {
    setSelectedTipo(tipo);
    setSelectedGrupo(null);
    setSelectedEspacio(null);
    setEspacios([]);
    form.setValue('idEspacio', 0);
    form.setValue('tipoUbicacion', '');
    onCategoriaChange(tipo.categoriaEvaluacion);
    setLoading(true);
    fetch(`/api/grupos?idTipoEspacio=${tipo.id}`)
      .then((r) => r.json())
      .then((data) => {
        setGrupos(data);
        setLoading(false);
      });
    setStep('grupo');
  }

  function selectGrupo(grupo: GrupoItem) {
    setSelectedGrupo(grupo);
    setSelectedEspacio(null);
    form.setValue('idEspacio', 0);
    setLoading(true);
    fetch(`/api/espacios?idGrupo=${grupo.id}&idTipoEspacio=${selectedTipo!.id}`)
      .then((r) => r.json())
      .then((data) => {
        setEspacios(data);
        setLoading(false);
      });
    setStep('espacio');
  }

  function selectEspacio(espacio: EspacioItem) {
    setSelectedEspacio(espacio);
    form.setValue('idEspacio', espacio.id, { shouldValidate: true });
    form.setValue('tipoUbicacion', selectedTipo!.nombre, { shouldValidate: true });
  }

  function jumpTo(target: Step) {
    if (target === 'tipo') {
      setStep('tipo');
      setSelectedTipo(null);
      setSelectedGrupo(null);
      setSelectedEspacio(null);
      setGrupos([]);
      setEspacios([]);
      form.setValue('idEspacio', 0);
      form.setValue('tipoUbicacion', '');
      onCategoriaChange(null);
    } else if (target === 'grupo' && selectedTipo) {
      setStep('grupo');
      setSelectedGrupo(null);
      setSelectedEspacio(null);
      setEspacios([]);
      form.setValue('idEspacio', 0);
    }
  }

  const stepIndex: Record<Step, number> = { tipo: 0, grupo: 1, espacio: 2 };

  const steps = [
    { key: 'tipo' as Step, label: selectedTipo?.nombre ?? 'Tipo de espacio' },
    { key: 'grupo' as Step, label: selectedGrupo?.nombre ?? 'Edificio' },
    { key: 'espacio' as Step, label: selectedEspacio?.espacio ?? 'Espacio' },
  ];

  return (
    <div className="space-y-4">
      <FormSectionHeader
        icon={MapPin}
        title="Ubicación"
        description="Selecciona tipo, edificio y espacio a inspeccionar"
      />

      {/* Stepper numerado */}
      <ol className="flex flex-col gap-px overflow-hidden border sm:flex-row sm:border-0 sm:gap-2">
        {steps.map((s, i) => {
          const isCurrent = s.key === step;
          const isDone = stepIndex[s.key] < stepIndex[step];
          const clickable = isDone;
          return (
            <li key={s.key} className="sm:flex-1">
              <button
                type="button"
                onClick={() => (clickable ? jumpTo(s.key) : undefined)}
                disabled={!clickable && !isCurrent}
                className={cn(
                  'flex w-full items-center gap-3 border-l-2 px-3 py-2.5 text-left transition-colors sm:border sm:border-l-2',
                  isCurrent && 'border-l-primary bg-accent sm:border-primary',
                  isDone &&
                    'border-l-primary/50 text-foreground hover:bg-accent sm:border-border sm:border-l-primary/50',
                  !isCurrent && !isDone && 'border-l-transparent text-muted-foreground sm:border-border',
                )}
              >
                <span
                  className={cn(
                    'flex h-6 w-6 shrink-0 items-center justify-center font-mono text-xs font-semibold',
                    isCurrent || isDone
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted text-muted-foreground',
                  )}
                >
                  {isDone ? <Check className="h-3.5 w-3.5" /> : String(i + 1).padStart(2, '0')}
                </span>
                <span className="flex flex-col leading-tight">
                  <span className="label-tech text-muted-foreground">Paso {i + 1}</span>
                  <span className="truncate text-sm font-medium">{s.label}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      {/* Cuadrícula de opciones */}
      {loading ? (
        <p className="border border-dashed py-6 text-center font-mono text-xs text-muted-foreground">
          Cargando…
        </p>
      ) : (
        <div className="grid gap-2 sm:grid-cols-2">
          {step === 'tipo' &&
            tipos.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => selectTipo(t)}
                className="flex items-center gap-2 border border-l-2 border-l-transparent px-3 py-3 text-left text-sm font-medium transition-colors hover:border-l-primary hover:bg-accent"
              >
                <MapPin className="h-4 w-4 shrink-0 text-muted-foreground" />
                {t.nombre}
              </button>
            ))}

          {step === 'grupo' &&
            grupos.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => selectGrupo(g)}
                className="flex items-center gap-2 border border-l-2 border-l-transparent px-3 py-3 text-left text-sm font-medium transition-colors hover:border-l-primary hover:bg-accent"
              >
                {g.nombre}
              </button>
            ))}

          {step === 'espacio' &&
            espacios.map((e) => {
              const isSelected = selectedEspacio?.id === e.id;
              return (
                <button
                  key={e.id}
                  type="button"
                  onClick={() => selectEspacio(e)}
                  className={cn(
                    'flex items-center justify-between gap-2 border border-l-2 px-3 py-3 text-left text-sm transition-colors hover:bg-accent',
                    isSelected
                      ? 'border-l-primary bg-primary/5'
                      : 'border-l-transparent hover:border-l-primary',
                  )}
                >
                  <span className="flex flex-col gap-0.5">
                    <span className={cn('font-medium', isSelected && 'text-primary')}>
                      {e.espacio}
                    </span>
                    {e.piso && (
                      <span className="font-mono text-[0.65rem] text-muted-foreground">
                        {e.piso}
                      </span>
                    )}
                  </span>
                  {isSelected && <Check className="h-4 w-4 shrink-0 text-primary" />}
                </button>
              );
            })}

          {step === 'tipo' && tipos.length === 0 && (
            <p className="col-span-full border border-dashed py-6 text-center font-mono text-xs text-muted-foreground">
              No hay tipos disponibles.
            </p>
          )}
        </div>
      )}

      {/* Resumen de selección */}
      {selectedEspacio && selectedTipo && selectedGrupo && (
        <div className="flex items-start gap-2 border-l-2 border-primary bg-primary/5 px-3 py-2.5">
          <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
          <div>
            <p className="font-medium text-primary">{selectedEspacio.espacio}</p>
            <p className="font-mono text-xs text-muted-foreground">
              {selectedTipo.nombre} · {selectedGrupo.nombre}
              {selectedEspacio.piso ? ` · ${selectedEspacio.piso}` : ''}
            </p>
          </div>
        </div>
      )}

      {form.formState.errors.idEspacio && (
        <p className="text-xs text-destructive">{form.formState.errors.idEspacio.message}</p>
      )}
    </div>
  );
}
