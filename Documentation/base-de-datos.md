# Base de Datos

Motor: **MySQL 8**. ORM: **Prisma 6** (provider `prisma-client`, salida
`src/generated/prisma`).

## Diagrama de relaciones

```
TipoEspacio ─┐                 Area ─┬─ User
             ├─ Espacio ─ Reporte    ├─ Personal ─ (reportesAsignados) ─ Reporte
Grupo ───────┘            │  │       └─ LogAccion ─ Reporte
                          │  └─ creadoPor ─ User
User ── Account / Session (NextAuth adapter)
```

## Modelos

### User
Usuarios del sistema (campos del adaptador NextAuth v5 + dominio).

| Campo | Tipo | Descripción |
|---|---|---|
| `id` | String (cuid) | PK |
| `name` | String? | Nombre |
| `email` | String unique | Correo |
| `emailVerified` / `image` | — | Adaptador NextAuth |
| `password` | String? | Hash bcrypt |
| `role` | Role | STAFF · ADMIN · TECNICO (default STAFF) |
| `areaId` | Int? → Area | Área del usuario (visibilidad de reportes) |
| `createdAt` / `updatedAt` | DateTime | — |

### TipoEspacio
Catálogo de tipos. **`categoriaEvaluacion`** decide qué criterios se puntúan.

| Campo | Tipo |
|---|---|
| `id` | Int PK |
| `nombre` | VarChar(100) |
| `categoriaEvaluacion` | `SALONES` \| `SANITARIOS` \| `AREAS_COMUNES` |
| `activo` | Boolean (default true) |

### Grupo
Edificios/agrupaciones. `id`, `nombre` VarChar(100), `activo` Boolean.

### Espacio
Espacio concreto dentro de un grupo.

| Campo | Tipo |
|---|---|
| `id` | Int PK |
| `espacio` | VarChar(150) |
| `piso` | VarChar(50)? |
| `activo` | Boolean |
| `idGrupo` / `idTipoEspacio` | FK |

### Personal
Responsables a los que se asignan reportes.

| Campo | Tipo |
|---|---|
| `id` | Int PK |
| `nombre` / `nombreNorm` | VarChar(100) (`nombreNorm` unique, para deduplicar) |
| `areaId` | Int? → Area |
| `rol` | Role? |
| `reportesAsignados` | Reporte[] (relación `ReportePersonalResponsable`) |

### Reporte
Modelo central.

| Campo | Tipo | Descripción |
|---|---|---|
| `id` | Int PK | |
| `fechaCreacion` | DateTime | auto |
| `fechaInspeccion` | DateTime | del formulario |
| `nombreSolicitante` | VarChar(50) | |
| `tipoUbicacion` | VarChar(50) | |
| `idEspacio` | FK → Espacio | |
| `descripcion` | VarChar(500)? | |
| `estado` | EstadoReporte | default PENDIENTE |
| `areaResponsable` | VarChar(50)? | área asignada |
| `observaciones` | VarChar(500)? | notas del técnico |
| `fechaAtencion` / `fechaResolucion` | DateTime? | timestamps de flujo |
| `evaluacion` | Json? | puntuación por categoría (ver abajo) |
| `isDraft` | Boolean | borrador |
| `creadoPorId` | FK → User? | |
| `personalResponsableId` | FK → Personal? | |
| `logAcciones` | LogAccion[] | bitácora |

Índices: `@@index([estado])`, `@@index([tipoUbicacion])`, `@@index([fechaCreacion])`.

**Campo `evaluacion` (JSON) — llaves según categoría:**
```typescript
// SALONES
{ limpieza:4, mobiliario:3, pantalla:5, pizarron:2, bote_basura:4, nivel_uso_bote:2 }
// SANITARIOS
{ limpieza_general:4, estado_sanitarios:3, papel_higienico:5, jabon:4,
  toallas_papel:3, botes_basura:4, funcionamiento_llaves:1 }
// AREAS_COMUNES
{ limpieza_general:4, estado_jardineria:3, mobiliario_exterior:4,
  botes_basura:3, iluminacion:5, accesibilidad:4 }
```
Valores 1-5 = condición (Crítico→Óptimo); `funcionamiento_llaves` = conteo.

### Area
Áreas responsables. `id`, `nombre` (unique), `activo`. Relaciona User, Personal y LogAccion.

### LogAccion
Bitácora de auditoría: `usuarioLogin`, `usuarioReal?`, `accion`, `detalle?`,
`ip?`, `dispositivo?`, `areaId?`, `reporteId?`, `createdAt`.

### Account / Session / VerificationToken
Requeridos por el adaptador Prisma de NextAuth v5. No se usan directamente.

## Transiciones de estado

```
PENDIENTE ──► EN_PROCESO ──► ATENDIDO
```
`EN_PROCESO` registra `fechaAtencion`; `ATENDIDO` registra `fechaResolucion`.
Definidas en `src/lib/utils/statusUtils.ts`:

```typescript
export const transicionesEstado: Record<EstadoReporte, EstadoReporte[]> = {
  PENDIENTE:  ["EN_PROCESO"],
  EN_PROCESO: ["ATENDIDO"],
  ATENDIDO:   [],
};
```

## Comandos

```bash
npm run db:push       # aplicar schema (desarrollo, sin migraciones)
npm run db:generate   # regenerar cliente
npm run db:seed       # cargar datos (deleteMany + recrear → idempotente)
npm run db:studio     # GUI
```
