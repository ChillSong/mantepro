# Arquitectura del Proyecto

## Stack tecnológico

| Capa | Tecnología | Versión |
|---|---|---|
| Framework | Next.js (App Router) | 16.2.1 |
| Lenguaje | TypeScript | 5.x |
| UI / React | React | 19.2 |
| Base de datos | MySQL | 8 |
| ORM | Prisma | 6.x |
| Autenticación | NextAuth.js v5 (beta) | 5.0.0-beta.30 |
| Estado global | Zustand (con persist) | 5.x |
| Formularios | react-hook-form + Zod | 7.x / 4.x |
| UI Components | shadcn/ui (Radix UI) | — |
| Styling | Tailwind CSS v4 (OKLCH) | 4.x |
| Tipografía | Archivo (display) + JetBrains Mono (datos) | — |
| Iconos | Lucide React | 1.x |
| Tema | next-themes (class strategy) | 0.4.x |
| Gráficas | Recharts | 3.x |
| Exportación | xlsx (SheetJS) | 0.18.x |
| Contenedores | Docker + Docker Compose | — |

> El sistema **no** usa Cloudinary ni subida de imágenes (la dependencia existe
> en `package.json` pero no se utiliza en el código).

## Estructura de directorios

```
mantepro/
├── prisma/
│   ├── schema.prisma          # Schema MySQL
│   └── seed.ts                # Áreas, usuarios, grupos y catálogo de espacios
│
├── src/
│   ├── app/
│   │   ├── (auth)/login/                # Login (sin shell)
│   │   ├── (dashboard)/                 # Shell: sidebar + header (protegido)
│   │   │   ├── layout.tsx               # Verifica sesión, pasa role al Sidebar
│   │   │   ├── dashboard/               # Panel + tabla de reportes
│   │   │   ├── reportes/nuevo/          # Formulario de inspección
│   │   │   ├── reportes/[id]/           # Detalle del reporte
│   │   │   ├── edificios/               # Gestión de tipos/grupos/espacios
│   │   │   ├── personal/                # Gestión de personal (ADMIN/STAFF)
│   │   │   └── analiticas/              # Consola de monitoreo (solo ADMIN)
│   │   ├── api/                         # Rutas REST (ver api.md)
│   │   ├── layout.tsx                   # Root: ThemeProvider, fuentes
│   │   ├── page.tsx                     # Redirige a /dashboard
│   │   └── (error|not-found).tsx
│   │
│   ├── components/
│   │   ├── ui/         # Primitivos shadcn/ui + compartidos
│   │   ├── layout/     # Sidebar, Header, Breadcrumb, ThemeToggle, IdentidadGuard
│   │   ├── dashboard/  # StatsCard, ReportsFilters, ReportsTable, DashboardClient…
│   │   ├── reportes/   # ReporteForm, ConditionMeter, secciones del formulario
│   │   ├── detalle/    # Vista de detalle del reporte
│   │   ├── edificios/  # EdificioManager
│   │   ├── personal/   # Gestión de personal
│   │   └── analiticas/ # AnaliticasClient (Recharts)
│   │
│   ├── lib/
│   │   ├── auth.ts            # NextAuth (Node.js): Prisma + Credentials
│   │   ├── prisma.ts          # Singleton del cliente Prisma
│   │   ├── analiticas.ts      # Consultas de métricas
│   │   ├── validations/       # Schemas Zod
│   │   └── utils/             # fechas, export Excel, estados
│   │
│   ├── store/                 # Stores Zustand
│   ├── types/                 # Augmentación de tipos (next-auth.d.ts)
│   └── generated/prisma/      # Cliente Prisma generado (no editar)
│
├── auth.config.ts             # Config NextAuth edge-safe (callbacks jwt/session)
├── middleware.ts              # Protección de rutas
├── Dockerfile                 # Multi-stage (deps → builder → runner)
├── docker-compose.yml         # db (MySQL) + migrate + app
└── .env / .env.example
```

## Decisiones de arquitectura

### Route Groups
- `(auth)` — login, sin shell de aplicación.
- `(dashboard)` — shell (sidebar + header), requiere sesión. El `layout.tsx`
  llama `auth()`, redirige a `/login` si no hay sesión y pasa `role` al Sidebar
  para filtrar la navegación por rol.

### NextAuth v5 — split de configuración
- `auth.config.ts` (edge-safe): páginas, `authorized()`, callbacks `jwt`/`session`
  que inyectan `role`, `id` y `areaId`.
- `src/lib/auth.ts` (Node): hace `...authConfig` + `PrismaAdapter` + provider
  `Credentials` (verificación bcrypt). Estrategia de sesión: **JWT**.
- `middleware.ts`: usa `auth.config.ts` en el Edge Runtime para proteger rutas.

### Prisma 6 — cliente generado
Provider `prisma-client` con salida a `src/generated/prisma`. Importar siempre:

```typescript
import { PrismaClient } from "@/generated/prisma/client";
```

El motor de consultas (`libquery_engine-*.so.node`) vive ahí y se empaca en el
build standalone vía `outputFileTracingIncludes` (ver `next.config.ts`).

### Evaluación como JSON por categoría
El estado del inmueble se guarda como `Json` en `Reporte.evaluacion`. Las llaves
**dependen de la categoría** del tipo de espacio (`SALONES`, `SANITARIOS`,
`AREAS_COMUNES`) y el valor es numérico:

```typescript
// Ejemplo SALONES
{ limpieza: 4, mobiliario: 3, pantalla: 5, pizarron: 2,
  bote_basura: 4, nivel_uso_bote: 2 }
```

- Criterios de condición → escala 1-5 (Crítico → Óptimo), capturados con
  `ConditionMeter`.
- Conteos como `funcionamiento_llaves` → entero.

Se eligió JSON para evitar joins y permitir criterios distintos por categoría
sin migraciones.

### Visibilidad por área
`GET /api/reportes` filtra por rol: los no-administradores solo ven reportes de
su área; el área "General" solo ve reportes `PENDIENTE` sin asignar. Los ADMIN
ven todo.

### Zustand con persist parcial
`useReporteFormStore` persiste el borrador del formulario en `localStorage` para
sobrevivir recargas. Los filtros del dashboard (`useUIStore`) se reinician al
recargar intencionalmente.

## Flujos de datos

```
Dashboard (Server) → getStats() [Prisma] → StatsCard (riel izquierdo)
                   → DashboardClient (Client) → useUIStore → GET /api/reportes → ReportsTable

/reportes/nuevo (Server) → ReporteForm (Client)
   ├── useReporteFormStore (draft en localStorage)
   ├── LocationPicker → GET /api/tipos-espacio · /api/grupos · /api/espacios
   ├── EvaluacionSection → ConditionMeter (puntuación 1-5)
   └── onSubmit → POST /api/reportes → /reportes/[id]

/reportes/[id] (Server) → findUnique → ReporteHeader, InfoGrid, EvaluacionChecklist
   └── EstadoSidebar (Client) → PATCH /api/reportes/[id] → router.refresh()
```

## Despliegue
Imagen multi-stage con salida `standalone`. `docker compose up -d --build`
levanta `db` (MySQL) → `migrate` (crea tablas + seed) → `app`. Ver `DOCKER.md`.
