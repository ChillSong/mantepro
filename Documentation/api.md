# API Reference

Todos los endpoints requieren sesión activa; sin ella retornan `401 No autorizado`.
Base URL en desarrollo: `http://localhost:3000/api`

## Reportes

### `GET /api/reportes`
Lista paginada (excluye borradores `isDraft:true`).

**Query:** `estado`, `tipoUbicacion`, `fechaDesde` (`YYYY-MM-DD`), `fechaHasta`,
`page` (def 1), `pageSize` (def 10, max 50).

**Visibilidad por rol:** los no-ADMIN solo ven reportes de **su área**; el área
"General" solo ve `PENDIENTE` sin asignar; ADMIN ve todo.

```json
{
  "data": [{
    "id": 1, "fechaCreacion": "...", "fechaInspeccion": "...",
    "nombreSolicitante": "María García", "tipoUbicacion": "Aulas",
    "estado": "PENDIENTE", "descripcion": "Luminaria dañada",
    "espacio": { "espacio": "A101",
      "grupo": { "nombre": "Edificio A" },
      "tipoEspacio": { "nombre": "Aulas" } }
  }],
  "total": 48, "page": 1, "pageSize": 10
}
```

### `POST /api/reportes`
Crea un reporte. `evaluacion` lleva las llaves de la categoría del espacio.

```json
{
  "nombreSolicitante": "María García",
  "fechaInspeccion": "2026-03-29",
  "tipoUbicacion": "Aulas",
  "idEspacio": 1,
  "descripcion": "Luminaria dañada",
  "evaluacion": { "limpieza": 4, "mobiliario": 3, "pantalla": 5,
                  "pizarron": 2, "bote_basura": 4, "nivel_uso_bote": 2 },
  "isDraft": false
}
```
`201 Created` con el `Reporte`. Si `nombreSolicitante` es nuevo, lo registra en `Personal`.

### `GET /api/reportes/[id]`
Reporte por ID con relaciones (`espacio`, `creadoPor`, `personalResponsable`,
`logAcciones`). `404` si no existe.

### `PATCH /api/reportes/[id]`
Actualiza estado/asignación (campos opcionales):
```json
{ "estado": "EN_PROCESO", "areaResponsable": "Eléctrico",
  "personalResponsableId": 3, "observaciones": "Se revisará el tablero" }
```
`EN_PROCESO` → asigna `fechaAtencion`; `ATENDIDO` → asigna `fechaResolucion`.
Registra entrada en la bitácora (`LogAccion`).

### `DELETE /api/reportes/[id]` — requiere **ADMIN**.

## Catálogos (tipos / grupos / espacios)

| Método | Ruta | Nota |
|---|---|---|
| `GET` | `/api/tipos-espacio` | `?includeInactive=true` para incluir inactivos |
| `POST` `PATCH` | `/api/tipos-espacio`, `/api/tipos-espacio/[id]` | alta / editar / activar (ADMIN) |
| `GET` | `/api/grupos` | `?idTipoEspacio=N`, `?includeInactive=true` |
| `POST` `PATCH` | `/api/grupos`, `/api/grupos/[id]` | (ADMIN) |
| `GET` | `/api/espacios` | `?idGrupo=N&idTipoEspacio=N`, `?includeInactive=true` |
| `POST` `PATCH` | `/api/espacios`, `/api/espacios/[id]` | (ADMIN) |

Usados por el `LocationPicker` (cascada `tipo → grupo → espacio`) y por
`EdificioManager`. El `GET /api/tipos-espacio` incluye `categoriaEvaluacion`.

## Áreas / Personal / Usuarios

| Método | Ruta | Descripción |
|---|---|---|
| `GET` `POST` | `/api/areas`, `/api/areas/[id]` | Áreas responsables |
| `GET` `POST` `PATCH` | `/api/personal`, `/api/personal/[id]` | Personal asignable |
| `GET` `POST` `PATCH` | `/api/usuarios`, `/api/usuarios/[id]` | Gestión de usuarios (ADMIN) |

## Estadísticas

### `GET /api/stats`
Métricas para el dashboard:
```json
{ "total": 248, "pendientes": 24, "enProceso": 12,
  "atendidos": 212, "atendidosRecientes": 18 }
```
`atendidosRecientes` = atendidos en los últimos 7 días.

## Analíticas

### `GET /api/analiticas?desde=ISO&hasta=ISO` — **solo ADMIN**
KPIs + series para la consola de monitoreo: `kpis`, `tendencia` (por día),
`porArea`, `porEdificio`, `porTipoEspacio`.

## Autenticación

### `GET|POST /api/auth/[...nextauth]`
Manejado por NextAuth v5: `session`, `signin/credentials`, `signout`, `csrf`.
