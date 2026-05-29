'use client';

import { useState, useCallback } from 'react';
import {
  ClipboardList,
  Clock,
  PlayCircle,
  CheckCircle2,
  TrendingUp,
  Timer,
  Loader2,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import type { AnaliticasData } from '@/lib/analiticas';

type Preset = '7d' | '30d' | '90d' | 'all';

const PRESET_LABELS: Record<Preset, string> = {
  '7d': '7 días',
  '30d': '30 días',
  '90d': '90 días',
  all: 'Todo',
};

function presetDates(preset: Preset): { desde: string; hasta: string } {
  const hasta = new Date();
  hasta.setHours(23, 59, 59, 999);
  const desde = new Date();
  if (preset === '7d') {
    desde.setDate(desde.getDate() - 6);
  } else if (preset === '30d') {
    desde.setDate(desde.getDate() - 29);
  } else if (preset === '90d') {
    desde.setDate(desde.getDate() - 89);
  } else {
    desde.setFullYear(2000, 0, 1);
  }
  desde.setHours(0, 0, 0, 0);
  return {
    desde: desde.toISOString(),
    hasta: hasta.toISOString(),
  };
}

// Paleta cobalto coherente con el tema MantePro
const COBALT = '#2f6fed';
const EMERALD = '#10b981';
const GRID = '#8888881f';
const PIE_COLORS = ['#2f6fed', '#10b981', '#f59e0b', '#ef4444', '#7c8cf8', '#0ea5e9'];

interface Props {
  initialData: AnaliticasData;
}

function PanelTitle({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2 border-b px-4 py-2.5">
      <span className="h-3 w-0.5 bg-primary" />
      <span className="label-tech text-muted-foreground">{children}</span>
    </div>
  );
}

export function AnaliticasClient({ initialData }: Props) {
  const [preset, setPreset] = useState<Preset>('30d');
  const [data, setData] = useState<AnaliticasData>(initialData);
  const [loading, setLoading] = useState(false);

  const changePreset = useCallback(async (next: Preset) => {
    setPreset(next);
    setLoading(true);
    const { desde, hasta } = presetDates(next);
    try {
      const res = await fetch(
        `/api/analiticas?desde=${encodeURIComponent(desde)}&hasta=${encodeURIComponent(hasta)}`,
      );
      if (res.ok) setData(await res.json());
    } finally {
      setLoading(false);
    }
  }, []);

  const { kpis, tendencia, porArea, porEdificio, porTipoEspacio } = data;

  const readout: { label: string; value: number | string; icon: LucideIcon; color: string }[] = [
    { label: 'Total reportes', value: kpis.total, icon: ClipboardList, color: 'text-primary' },
    { label: 'Pendientes', value: kpis.pendientes, icon: Clock, color: 'text-amber-500' },
    { label: 'En proceso', value: kpis.enProceso, icon: PlayCircle, color: 'text-blue-500' },
    { label: 'Atendidos', value: kpis.atendidos, icon: CheckCircle2, color: 'text-emerald-500' },
    { label: 'Nuevos · 7d', value: kpis.nuevosSemana, icon: TrendingUp, color: 'text-violet-500' },
    {
      label: 'Tiempo prom.',
      value: kpis.tiempoPromedioHoras != null ? `${kpis.tiempoPromedioHoras}h` : '—',
      icon: Timer,
      color: 'text-rose-500',
    },
  ];

  return (
    <div className="space-y-4">
      {/* Encabezado + rango */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="label-tech mb-1.5 text-primary">{'// Consola de monitoreo'}</p>
          <h1 className="text-2xl font-bold tracking-tight">Analíticas</h1>
        </div>
        <div className="flex items-center gap-3 self-start sm:self-auto">
          {loading && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
          <div className="flex gap-px border">
            {(Object.keys(PRESET_LABELS) as Preset[]).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => changePreset(p)}
                disabled={loading}
                className={cn(
                  'label-tech px-3 py-1.5 transition-colors disabled:opacity-50',
                  preset === p
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-card text-muted-foreground hover:bg-accent',
                )}
              >
                {PRESET_LABELS[p]}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Panel hero: cluster de indicadores + actividad */}
      <Card className="overflow-hidden border-l-2 border-l-primary p-0">
        <div className="grid lg:grid-cols-[260px_1fr]">
          {/* Cluster de indicadores (lectura vertical) */}
          <div className="border-b lg:border-b-0 lg:border-r">
            <PanelTitle>Indicadores</PanelTitle>
            <div className="px-4">
              {readout.map(({ label, value, icon: Icon, color }) => (
                <div
                  key={label}
                  className="flex items-center justify-between gap-3 border-b py-3 last:border-0"
                >
                  <div className="flex items-center gap-2">
                    <Icon className={cn('h-4 w-4 shrink-0', color)} />
                    <span className="label-tech text-muted-foreground">{label}</span>
                  </div>
                  <span className="font-mono text-2xl font-semibold tabular-nums leading-none">
                    {value}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Actividad (tendencia dominante) */}
          <div className="min-w-0">
            <PanelTitle>Actividad de reportes por día</PanelTitle>
            <div className="p-4">
              {tendencia.length === 0 ? (
                <p className="py-16 text-center text-sm text-muted-foreground">
                  Sin datos en este período.
                </p>
              ) : (
                <ResponsiveContainer width="100%" height={260}>
                  <LineChart data={tendencia} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={GRID} />
                    <XAxis
                      dataKey="fecha"
                      tick={{ fontSize: 10 }}
                      tickFormatter={(v: string) => v.slice(5)}
                    />
                    <YAxis tick={{ fontSize: 10 }} allowDecimals={false} />
                    <Tooltip
                      contentStyle={{ fontSize: 12 }}
                      labelFormatter={(v) => `Fecha: ${v}`}
                    />
                    <Line
                      type="monotone"
                      dataKey="total"
                      name="Reportes"
                      stroke={COBALT}
                      strokeWidth={2}
                      dot={false}
                      activeDot={{ r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>
      </Card>

      {/* Desglose en tres columnas */}
      <div className="grid gap-4 lg:grid-cols-3">
        {/* Por área */}
        <Card className="overflow-hidden p-0">
          <PanelTitle>Por área responsable</PanelTitle>
          <div className="p-4">
            {porArea.length === 0 ? (
              <p className="py-12 text-center text-sm text-muted-foreground">Sin asignaciones.</p>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart
                  data={porArea}
                  layout="vertical"
                  margin={{ top: 0, right: 8, left: 4, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={GRID} horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 10 }} allowDecimals={false} />
                  <YAxis
                    type="category"
                    dataKey="area"
                    tick={{ fontSize: 10 }}
                    width={90}
                    tickFormatter={(v: string) => (v.length > 14 ? `${v.slice(0, 13)}…` : v)}
                  />
                  <Tooltip contentStyle={{ fontSize: 12 }} />
                  <Legend iconSize={10} wrapperStyle={{ fontSize: 11 }} />
                  <Bar dataKey="total" name="Total" fill={COBALT} radius={[0, 2, 2, 0]} />
                  <Bar dataKey="atendidos" name="Atendidos" fill={EMERALD} radius={[0, 2, 2, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>

        {/* Por tipo de espacio */}
        <Card className="overflow-hidden p-0">
          <PanelTitle>Por tipo de espacio</PanelTitle>
          <div className="flex justify-center p-4">
            {porTipoEspacio.length === 0 ? (
              <p className="py-12 text-center text-sm text-muted-foreground">Sin datos.</p>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie
                    data={porTipoEspacio}
                    dataKey="total"
                    nameKey="tipo"
                    cx="50%"
                    cy="50%"
                    outerRadius={75}
                    label={({ name, percent }: { name?: string; percent?: number }) => {
                      const n = name ?? '';
                      const pct = ((percent ?? 0) * 100).toFixed(0);
                      return `${n.length > 10 ? n.slice(0, 9) + '…' : n} (${pct}%)`;
                    }}
                    labelLine={false}
                  >
                    {porTipoEspacio.map((_, i) => (
                      <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ fontSize: 12 }} />
                  <Legend iconSize={10} wrapperStyle={{ fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>

        {/* Por edificio */}
        <Card className="overflow-hidden p-0">
          <PanelTitle>Por edificio · top 10</PanelTitle>
          <div className="p-4">
            {porEdificio.length === 0 ? (
              <p className="py-12 text-center text-sm text-muted-foreground">Sin datos.</p>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart
                  data={porEdificio}
                  layout="vertical"
                  margin={{ top: 0, right: 8, left: 4, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={GRID} horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 10 }} allowDecimals={false} />
                  <YAxis
                    type="category"
                    dataKey="edificio"
                    tick={{ fontSize: 10 }}
                    width={100}
                    tickFormatter={(v: string) => (v.length > 15 ? `${v.slice(0, 14)}…` : v)}
                  />
                  <Tooltip contentStyle={{ fontSize: 12 }} />
                  <Bar dataKey="total" name="Reportes" fill={COBALT} radius={[0, 2, 2, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>
      </div>

      {/* Tabla de eficiencia */}
      {porArea.length > 0 && (
        <Card className="overflow-hidden border-l-2 border-l-primary p-0">
          <PanelTitle>Eficiencia por área</PanelTitle>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/40">
                  <th className="label-tech px-4 py-2.5 text-left text-muted-foreground">Área</th>
                  <th className="label-tech px-4 py-2.5 text-right text-muted-foreground">Total</th>
                  <th className="label-tech px-4 py-2.5 text-right text-muted-foreground">
                    Atendidos
                  </th>
                  <th className="label-tech px-4 py-2.5 text-right text-muted-foreground">
                    % Cumplimiento
                  </th>
                  <th className="label-tech px-4 py-2.5 text-right text-muted-foreground">
                    Tiempo prom.
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {porArea.map((row) => {
                  const pct = row.total > 0 ? Math.round((row.atendidos / row.total) * 100) : 0;
                  return (
                    <tr key={row.area} className="transition-colors hover:bg-muted/30">
                      <td className="px-4 py-2.5 font-medium">{row.area}</td>
                      <td className="px-4 py-2.5 text-right font-mono tabular-nums">{row.total}</td>
                      <td className="px-4 py-2.5 text-right font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                        {row.atendidos}
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono tabular-nums">
                        <span
                          className={
                            pct >= 80
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : pct >= 50
                                ? 'text-amber-600 dark:text-amber-400'
                                : 'text-destructive'
                          }
                        >
                          {pct}%
                        </span>
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono tabular-nums text-muted-foreground">
                        {row.tiempoPromedioHoras != null ? `${row.tiempoPromedioHoras}h` : '—'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
