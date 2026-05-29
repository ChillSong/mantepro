import Link from 'next/link';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { ClipboardList, Clock, CheckCircle2, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { StatsCard } from '@/components/dashboard/StatsCard';
import { ReportsFilters } from '@/components/dashboard/ReportsFilters';
import { DashboardClient } from '@/components/dashboard/DashboardClient';
import { ExportButton } from '@/components/dashboard/ExportButton';

async function getStats() {
  const [total, pendientes, atendidosRecientes] = await Promise.all([
    prisma.reporte.count({ where: { isDraft: false } }),
    prisma.reporte.count({ where: { estado: 'PENDIENTE', isDraft: false } }),
    prisma.reporte.count({
      where: {
        estado: 'ATENDIDO',
        isDraft: false,
        fechaResolucion: {
          gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        },
      },
    }),
  ]);
  return { total, pendientes, atendidosRecientes };
}

export default async function DashboardPage() {
  await auth();
  const stats = await getStats();

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="label-tech mb-1.5 text-primary">{'// Panel de control'}</p>
          <h1 className="text-2xl font-bold tracking-tight">Panel Principal</h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            Gestión de reportes de instalaciones
          </p>
        </div>
        <Button asChild className="gap-2 self-start sm:self-auto">
          <Link href="/reportes/nuevo">
            <Plus className="h-4 w-4" />
            Nuevo reporte
          </Link>
        </Button>
      </div>

      {/* Indicadores (riel izquierdo) + registro de reportes (derecha) */}
      <div className="grid gap-6 lg:grid-cols-[minmax(220px,260px)_1fr]">
        <aside className="space-y-3">
          <p className="label-tech text-muted-foreground">Indicadores</p>
          <StatsCard
            title="Total de reportes"
            value={stats.total}
            icon={ClipboardList}
            iconColor="text-primary"
          />
          <StatsCard
            title="Pendientes de acción"
            value={stats.pendientes}
            description="Requieren atención"
            icon={Clock}
            iconColor="text-amber-500"
          />
          <StatsCard
            title="Atendidos recientes"
            value={stats.atendidosRecientes}
            description="Últimos 7 días"
            icon={CheckCircle2}
            iconColor="text-emerald-500"
          />
        </aside>

        <section className="min-w-0 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="label-tech text-muted-foreground">Registro de reportes</p>
            <ExportButton />
          </div>
          <ReportsFilters />
          <Card className="overflow-hidden">
            <CardContent className="p-0">
              <DashboardClient />
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  );
}
