# Catálogo de Componentes

Identidad visual de MantePro: estética de *estación de control* — esquinas casi
rectas (`--radius: 0.125rem`), acento cobalto, tipografía **Archivo** + **JetBrains
Mono**, etiquetas técnicas en mono (`.label-tech`) y rieles de acento.

## Layout

### `Sidebar` — `src/components/layout/Sidebar.tsx`
Panel lateral oscuro tipo instrumento. Solo visible en `lg+` (en móvil se abre
dentro de un `Sheet` desde el Header).

- Marca: icono `Wrench` sobre bloque cobalto + wordmark "MantePro" + tagline mono.
- Navegación con riel de acento izquierdo en el ítem activo.
- Pie de estado: punto "sistema en línea" + versión + `ThemeToggle`.

**Prop:** `{ role?: string | null }` — filtra los ítems por rol.

| Ícono | Label | Ruta | Roles |
|---|---|---|---|
| LayoutDashboard | Panel Principal | `/dashboard` | ADMIN · STAFF · TECNICO |
| Building2 | Edificios | `/edificios` | ADMIN · STAFF · TECNICO |
| Users | Personal | `/personal` | ADMIN · STAFF |
| BarChart3 | Analíticas | `/analiticas` | ADMIN |

> Si `role` es `undefined` se asume el mínimo (TECNICO).

### `Header` — `src/components/layout/Header.tsx`
Barra superior sticky con línea de acento cobalto arriba.

- Disparador del `Sheet` móvil (`< lg`) → Sidebar con `role`.
- Etiqueta de contexto mono `MantePro // control de mantenimiento`.
- Menú de usuario: nombre, email, rol, cerrar sesión.

**Props:** `{ userName?, userEmail?, userRole? }`

### `ThemeToggle` · `PageBreadcrumb` · `IdentidadGuard`
- `ThemeToggle` — alterna claro/oscuro (`next-themes`).
- `PageBreadcrumb` — breadcrumb shadcn. `{ segments: {label, href?}[] }`.
- `IdentidadGuard` — solicita identidad real en cuentas compartidas; expone
  `useIdentidad()`.

## Dashboard

| Componente | Rol |
|---|---|
| `StatsCard` | Mosaico de indicador: número mono grande, etiqueta `.label-tech`, riel de acento. Props `{ title, value, description?, icon, iconColor?, trend? }` |
| `ReportsFilters` | Barra de filtros mono (tipo, estado, desde, hasta, limpiar). Escribe en `useUIStore` |
| `ReportsTable` | Tabla de reportes (server-compatible). `{ reportes }` |
| `TablePagination` | Paginación reactiva sobre `useUIStore`. `{ total }` |
| `DashboardClient` | Fetch reactivo `GET /api/reportes` al cambiar filtros; `Skeleton` al cargar |
| `ExportButton` | Exporta los reportes filtrados a `.xlsx` (`pageSize=1000`) |

El **layout del dashboard** ubica los indicadores en un riel vertical izquierdo
y la tabla a la derecha (filtros como barra de herramientas).

## Formulario de inspección

### `ReporteForm` — `src/components/reportes/ReporteForm.tsx`
- `useForm` + `zodResolver(reporteFormSchema)`.
- Borrador: `DraftBanner` + `useReporteFormStore`.
- Enviar → `POST /api/reportes` → `/reportes/[id]`.

### `ConditionMeter` — `src/components/reportes/ConditionMeter.tsx`
Medidor de 5 segmentos para **puntuar la condición** de un criterio.
- `variant="condicion"` → rampa rojo→ámbar→verde + etiqueta Crítico…Óptimo.
- `variant="escala"` → segmentos cobalto neutros (p. ej. nivel de uso).
- Click en el segmento activo → vuelve a "sin evaluar" (0).

**Props:** `{ id, label, icon?, value, onChange, variant?, hint? }`

### `FormSectionHeader` — `{ icon, title, description? }`

### Secciones — reciben `form: UseFormReturn<ReporteFormValues>`

| Componente | Campos / función |
|---|---|
| `InfoGeneralSection` | `nombreSolicitante`, `fechaInspeccion` |
| `LocationPicker` | Flujo `tipo → edificio → espacio` con **stepper numerado** y opciones en cuadrícula; setea `idEspacio`, `tipoUbicacion` y la categoría de evaluación |
| `EvaluacionSection` | "Estado del Inmueble" — `ConditionMeter` por criterio según categoría (`SALONES` / `SANITARIOS` / `AREAS_COMUNES`) |
| `ComentariosSection` | `descripcion` |

## Vista detalle del reporte

| Componente | Rol |
|---|---|
| `ReporteHeader` | Nº de reporte, `StatusBadge`, timestamps |
| `InfoGrid` | Datos básicos (solicitante, fecha, tipo, edificio, espacio) |
| `EvaluacionChecklist` | Renderiza el JSON de evaluación **dinámicamente** con medidores de solo lectura (espeja la captura): condición 1-5, conteos numéricos, booleanos heredados |
| `EstadoSidebar` | Gestión de estado/asignación. Botones según rol y estado |
| `AsignarTareaModal` | Asignar/resolver: área, responsable, observaciones → `PATCH /api/reportes/[id]` |
| `BitacoraPanel` | Bitácora de acciones (solo ADMIN) |

## Otras secciones
- `edificios/EdificioManager` — navegador tipo→grupo→espacio con stepper, alta/edición y activar/desactivar (edición solo ADMIN).
- `analiticas/AnaliticasClient` — **consola de monitoreo**: panel hero (cluster de indicadores + actividad), desglose en 3 columnas y tabla de eficiencia (Recharts, paleta cobalto).
- `personal/PersonalAdminClient` · `PersonalStaffClient` — gestión de personal.

## UI compartidos
- `StatusBadge` — color por estado (PENDIENTE ámbar · EN_PROCESO azul · ATENDIDO esmeralda).
- `UserAvatar` — iniciales con color por inicial.
- `EmptyState` — estado vacío con icono/título/descripción.

Primitivos shadcn/ui en `src/components/ui/`:
`alert · avatar · badge · breadcrumb · button · calendar · card · dialog ·
dropdown-menu · form · input · label · popover · select · separator · sheet ·
skeleton · switch · table · textarea · tooltip`
