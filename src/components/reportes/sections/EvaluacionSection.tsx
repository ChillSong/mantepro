'use client';

import {
  Gauge,
  Trash2,
  Monitor,
  PenLine,
  Package,
  Droplets,
  ShowerHead,
  ScrollText,
  SoapDispenserDroplet,
  KeyRound,
  Flower2,
  Armchair,
  Lightbulb,
  Accessibility,
  Layers,
  Sparkles,
} from 'lucide-react';
import { FormSectionHeader } from '../FormSectionHeader';
import { ConditionMeter } from '../ConditionMeter';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { UseFormReturn } from 'react-hook-form';
import type { CategoriaEvaluacion, ReporteFormValues } from '@/lib/validations/reporte.schema';

interface EvaluacionSectionProps {
  form: UseFormReturn<ReporteFormValues>;
  categoria: CategoriaEvaluacion | null;
}

export function EvaluacionSection({ form, categoria }: EvaluacionSectionProps) {
  const ev = (form.watch('evaluacion') ?? {}) as Record<string, boolean | number>;
  const set = (key: string, val: number) =>
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    form.setValue(`evaluacion.${key}` as any, val, { shouldValidate: true });
  const score = (key: string) => Number(ev[key] ?? 0);

  if (!categoria) {
    return (
      <div className="space-y-4">
        <FormSectionHeader
          icon={Gauge}
          title="Estado del Inmueble"
          description="Selecciona el tipo de ubicación para puntuar su estado"
        />
        <p className="border border-dashed py-6 text-center font-mono text-xs text-muted-foreground">
          Los criterios aparecerán al elegir el tipo de ubicación.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <FormSectionHeader
        icon={Gauge}
        title="Estado del Inmueble"
        description="Puntúa la condición de cada criterio: crítico → óptimo"
      />

      {categoria === 'SALONES' && (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            <ConditionMeter
              id="limpieza"
              label="Limpieza"
              icon={Sparkles}
              value={score('limpieza')}
              onChange={(v) => set('limpieza', v)}
            />
            <ConditionMeter
              id="mobiliario"
              label="Mobiliario"
              icon={Armchair}
              value={score('mobiliario')}
              onChange={(v) => set('mobiliario', v)}
            />
            <ConditionMeter
              id="pantalla"
              label="Pantalla"
              icon={Monitor}
              value={score('pantalla')}
              onChange={(v) => set('pantalla', v)}
            />
            <ConditionMeter
              id="pizarron"
              label="Pizarrón"
              icon={PenLine}
              value={score('pizarron')}
              onChange={(v) => set('pizarron', v)}
            />
            <ConditionMeter
              id="bote_basura"
              label="Bote de basura"
              icon={Trash2}
              value={score('bote_basura')}
              onChange={(v) => set('bote_basura', v)}
            />
            <ConditionMeter
              id="nivel_uso_bote"
              label="Nivel de uso del bote"
              icon={Package}
              variant="escala"
              value={score('nivel_uso_bote')}
              onChange={(v) => set('nivel_uso_bote', v)}
              hint="1 = casi vacío · 5 = completamente lleno"
            />
          </div>
        </>
      )}

      {categoria === 'SANITARIOS' && (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            <ConditionMeter
              id="limpieza_general"
              label="Limpieza general"
              icon={Droplets}
              value={score('limpieza_general')}
              onChange={(v) => set('limpieza_general', v)}
            />
            <ConditionMeter
              id="estado_sanitarios"
              label="Estado de sanitarios"
              icon={ShowerHead}
              value={score('estado_sanitarios')}
              onChange={(v) => set('estado_sanitarios', v)}
            />
            <ConditionMeter
              id="papel_higienico"
              label="Papel higiénico"
              icon={ScrollText}
              value={score('papel_higienico')}
              onChange={(v) => set('papel_higienico', v)}
            />
            <ConditionMeter
              id="jabon"
              label="Jabón"
              icon={SoapDispenserDroplet}
              value={score('jabon')}
              onChange={(v) => set('jabon', v)}
            />
            <ConditionMeter
              id="toallas_papel"
              label="Toallas de papel"
              icon={Layers}
              value={score('toallas_papel')}
              onChange={(v) => set('toallas_papel', v)}
            />
            <ConditionMeter
              id="botes_basura"
              label="Botes de basura"
              icon={Trash2}
              value={score('botes_basura')}
              onChange={(v) => set('botes_basura', v)}
            />
          </div>
          <div className="space-y-2 border-l-2 border-primary/40 bg-muted/40 p-3">
            <Label
              htmlFor="funcionamiento_llaves"
              className="label-tech flex items-center gap-2 text-muted-foreground"
            >
              <KeyRound className="h-4 w-4" />
              Llaves en mal estado (conteo)
            </Label>
            <Input
              id="funcionamiento_llaves"
              type="number"
              min={0}
              className="w-32 font-mono"
              value={(ev.funcionamiento_llaves as number) ?? 0}
              onChange={(e) => set('funcionamiento_llaves', parseInt(e.target.value) || 0)}
            />
          </div>
        </>
      )}

      {categoria === 'AREAS_COMUNES' && (
        <div className="grid gap-3 sm:grid-cols-2">
          <ConditionMeter
            id="limpieza_general"
            label="Limpieza general"
            icon={Droplets}
            value={score('limpieza_general')}
            onChange={(v) => set('limpieza_general', v)}
          />
          <ConditionMeter
            id="estado_jardineria"
            label="Estado de jardinería"
            icon={Flower2}
            value={score('estado_jardineria')}
            onChange={(v) => set('estado_jardineria', v)}
          />
          <ConditionMeter
            id="mobiliario_exterior"
            label="Mobiliario exterior"
            icon={Armchair}
            value={score('mobiliario_exterior')}
            onChange={(v) => set('mobiliario_exterior', v)}
          />
          <ConditionMeter
            id="botes_basura"
            label="Botes de basura"
            icon={Trash2}
            value={score('botes_basura')}
            onChange={(v) => set('botes_basura', v)}
          />
          <ConditionMeter
            id="iluminacion"
            label="Iluminación"
            icon={Lightbulb}
            value={score('iluminacion')}
            onChange={(v) => set('iluminacion', v)}
          />
          <ConditionMeter
            id="accesibilidad"
            label="Accesibilidad"
            icon={Accessibility}
            value={score('accesibilidad')}
            onChange={(v) => set('accesibilidad', v)}
          />
        </div>
      )}
    </div>
  );
}
