'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Building2, Users, BarChart3, Wrench } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ThemeToggle } from './ThemeToggle';

type Rol = 'ADMIN' | 'STAFF' | 'TECNICO';

const navItems: {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  roles: Rol[];
}[] = [
  { href: '/dashboard', label: 'Panel Principal', icon: LayoutDashboard, roles: ['ADMIN', 'STAFF', 'TECNICO'] },
  { href: '/edificios', label: 'Edificios', icon: Building2, roles: ['ADMIN', 'STAFF', 'TECNICO'] },
  { href: '/personal', label: 'Personal', icon: Users, roles: ['ADMIN', 'STAFF'] },
  { href: '/analiticas', label: 'Analíticas', icon: BarChart3, roles: ['ADMIN'] },
];

export function Sidebar({ role }: { role?: string | null }) {
  const pathname = usePathname();
  const items = navItems.filter((item) => item.roles.includes((role ?? 'TECNICO') as Rol));

  return (
    <aside className="flex h-full w-64 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground">
      {/* Marca */}
      <div className="flex items-center gap-3 border-b border-sidebar-border px-5 py-5">
        <span className="flex h-9 w-9 items-center justify-center bg-sidebar-primary text-sidebar-primary-foreground">
          <Wrench className="h-5 w-5" />
        </span>
        <span className="flex flex-col leading-none">
          <span className="text-lg font-extrabold tracking-tight">MantePro</span>
          <span className="label-tech mt-1 text-[0.6rem] text-sidebar-foreground/45">
            gestión técnica
          </span>
        </span>
      </div>

      {/* Navegación */}
      <nav className="flex-1 overflow-y-auto px-3 py-5">
        <p className="label-tech px-3 pb-2 text-sidebar-foreground/35">Operación</p>
        <div className="space-y-0.5">
          {items.map(({ href, label, icon: Icon }) => {
            const isActive = pathname === href || pathname.startsWith(href + '/');
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  'group relative flex items-center gap-3 border-l-2 px-3 py-2.5 text-sm font-medium transition-colors',
                  isActive
                    ? 'border-sidebar-primary bg-sidebar-accent text-sidebar-primary-foreground'
                    : 'border-transparent text-sidebar-foreground/65 hover:border-sidebar-border hover:bg-sidebar-accent/60 hover:text-sidebar-foreground',
                )}
              >
                <Icon
                  className={cn(
                    'h-4 w-4 shrink-0 transition-colors',
                    isActive ? 'text-sidebar-primary' : 'text-sidebar-foreground/45',
                  )}
                />
                {label}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Pie de estado */}
      <div className="border-t border-sidebar-border px-4 py-3">
        <div className="mb-2 flex items-center gap-2">
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400/70" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
          </span>
          <span className="label-tech text-sidebar-foreground/45">sistema en línea</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="font-mono text-xs text-sidebar-foreground/40">v1.0.0</span>
          <ThemeToggle />
        </div>
      </div>
    </aside>
  );
}
