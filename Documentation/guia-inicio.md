# Guía de Inicio

## Requisitos previos

- Node.js 22+
- MySQL 8 (local o vía Docker Compose)
- npm

## Instalación

```bash
cd faciltrack_antonio
npm install
```

## Variables de entorno

```bash
cp .env.example .env
```

### `.env` — variables requeridas

```env
# Base de datos MySQL.
# Para desarrollo local con la DB del compose, el host expone el puerto 3307:
DATABASE_URL="mysql://mantepro:mantepro@localhost:3307/mantepro"

# NextAuth v5 — generar con: openssl rand -base64 32
AUTH_SECRET="..."

# Google OAuth 2.0 (migración planeada, aún no aplicada — opcional)
GOOGLE_CLIENT_ID=""
GOOGLE_CLIENT_SECRET=""
```

> Dentro de `docker-compose` el servicio `app` usa la red interna
> (`db:3306`). Desde el host (`npm run dev`) se usa `localhost:3307`.

## Base de datos

### Opción A — MySQL local

```bash
# Crea la base y un usuario (una vez), luego:
npm run db:push     # crea las tablas
npm run db:seed     # carga áreas, usuarios y catálogo de espacios
```

### Opción B — Docker Compose (automático)

```bash
docker compose up -d --build
```

Levanta `db` → `migrate` (corre `db push` + seed y termina) → `app`. Sin pasos
manuales. Ver `DOCKER.md`.

### Usuarios creados por el seed

| Email | Contraseña | Rol | Nombre |
|---|---|---|---|
| `admin@mantepro.local` | `admin123` | ADMIN | Administrador del Sistema |
| `staff@mantepro.local` | `staff123` | STAFF | Coordinador de Campus |
| `tecnico@mantepro.local` | `tecnico123` | TECNICO | Técnico de Planta |

El seed también carga 7 áreas responsables (General, Mantenimiento, Eléctrico,
Hidráulico, Aseo y Limpieza, Obra Civil, Sistemas y TI) y el catálogo completo
de tipos, grupos y espacios.

> El seed empieza con `deleteMany` de todas las tablas: re-ejecutarlo **resetea**
> los datos.

## Iniciar el servidor de desarrollo

```bash
npm run dev
```

Abre `http://localhost:3000` (la raíz redirige a `/dashboard`).

## Scripts disponibles

| Comando | Descripción |
|---|---|
| `npm run dev` | Servidor de desarrollo (`localhost:3000`) |
| `npm run build` | Build de producción (salida `standalone`) |
| `npm run start` | Servidor de producción |
| `npm run lint` | ESLint |
| `npm run db:push` | Sincronizar schema con MySQL |
| `npm run db:seed` | Cargar datos iniciales |
| `npm run db:studio` | Prisma Studio (GUI) |
| `npm run db:generate` | Regenerar el cliente Prisma |

## Regenerar el cliente Prisma

Tras modificar `prisma/schema.prisma`:

```bash
npm run db:push        # aplica cambios a la BD
npm run db:generate    # regenera el cliente en src/generated/prisma/
```
