# MantePro — Documentación del Proyecto

Sistema de gestión de reportes de instalaciones escolares.

## Índice

| Documento | Descripción |
|---|---|
| [Arquitectura](./arquitectura.md) | Estructura del proyecto, stack tecnológico y decisiones de diseño |
| [Base de Datos](./base-de-datos.md) | Modelos, relaciones y esquema Prisma |
| [API](./api.md) | Referencia de todos los endpoints REST |
| [Componentes](./componentes.md) | Catálogo de componentes React por sección |
| [Autenticación](./autenticacion.md) | Flujo de auth, roles y protección de rutas |
| [Guía de Inicio](./guia-inicio.md) | Setup local, variables de entorno y comandos |
| [Locations](./Locations.md) | Árbol completo de espacios del catálogo (seed) |
| [Docker](../DOCKER.md) | Despliegue con Docker Compose (db + migrate + app) |

---

## Inicio rápido

**Con Docker (automático):**
```bash
cp .env.example .env   # define AUTH_SECRET
docker compose up -d --build
```
Levanta `db` → `migrate` (schema + seed) → `app`.

**Local:**
```bash
npm install
npm run db:push && npm run db:seed
npm run dev
```

Abrir `http://localhost:3000` → redirige a `/dashboard`.

**Cuenta de prueba:** `admin@mantepro.local` / `admin123`

---

## Páginas principales

| Ruta | Descripción | Roles |
|---|---|---|
| `/login` | Inicio de sesión | público |
| `/dashboard` | Panel con indicadores + tabla de reportes | todos |
| `/reportes/nuevo` | Formulario de inspección | todos |
| `/reportes/[id]` | Detalle del reporte + gestión de estado | todos |
| `/edificios` | Tipos, grupos y espacios (edición: ADMIN) | todos |
| `/personal` | Gestión de personal | ADMIN · STAFF |
| `/analiticas` | Consola de monitoreo (gráficas) | ADMIN |
