import { Building2 } from 'lucide-react';
import { auth } from '@/lib/auth';
import { EdificioManager } from '@/components/edificios/EdificioManager';

export default async function EdificiosPage() {
  const session = await auth();
  const isAdmin = session?.user?.role === 'ADMIN';

  return (
    <div className="space-y-6">
      <div>
        <p className="label-tech mb-1.5 text-primary">{'// Inventario de espacios'}</p>
        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
          <Building2 className="h-6 w-6 text-primary" />
          Gestión de Ubicaciones
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Navega y administra los tipos, grupos y espacios de la institución
        </p>
      </div>

      <EdificioManager isAdmin={isAdmin} />
    </div>
  );
}
