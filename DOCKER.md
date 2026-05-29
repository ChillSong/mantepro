# Despliegue con Docker

Cumple §15 del Entregable ("Uso de Contenedores y Despliegue"). Dos servicios en
`docker-compose.yml`:

| Servicio | Imagen | Puerto host | Rol |
|---|---|---|---|
| `db`      | `mysql:8`            | `3307 → 3306` | Base de datos |
| `migrate` | build stage `builder` | —             | Crea tablas (`db push`) + seed, luego termina |
| `app`     | build `Dockerfile`    | `3000 → 3000` | App Next.js (output standalone) |

## 1. Configurar entorno

```bash
cp .env.example .env
# editar .env: generar AUTH_SECRET con `openssl rand -base64 32`
```

`docker-compose` lee `.env` automáticamente.

## 2. Levantar todo

```bash
docker compose up -d --build
```

Orden automático: `db` (espera healthcheck) → `migrate` (crea tablas con
`prisma db push` y carga el seed, luego termina) → `app` arranca cuando
`migrate` completa con éxito. No hay pasos manuales de inicialización.

App disponible en http://localhost:3000

> El seed empieza borrando todo (`deleteMany`), así que es idempotente: cada
> `up` resetea los datos demo. Para conservar datos entre arranques, comenta el
> `command` del servicio `migrate` tras la primera carga.

## Comandos útiles

```bash
docker compose logs -f app    # logs de la app
docker compose down           # parar (conserva datos en el volumen mysqldata)
docker compose down -v        # parar y BORRAR datos
docker compose build app      # reconstruir solo la app
```

## Notas

- **Dentro de Docker** la app usa `db:3306` (red interna). **En `npm run dev`** desde
  el host usa `localhost:3307`. El `.env.example` documenta ambas.
- El `Dockerfile` es multi-stage (deps → builder → runner) y usa `output: "standalone"`
  de Next para una imagen final mínima.
- Prisma client se genera en el stage `builder` (`npx prisma generate`) en
  `src/generated/prisma`. El motor `.so.node` se empaca en `.next/standalone`
  mediante `outputFileTracingIncludes` (ver `next.config.ts`), por eso el runner
  no necesita copiar `node_modules/.prisma`.
- El servicio `migrate` reutiliza el stage `builder` (que sí trae el CLI de
  Prisma y `tsx`) para correr `db push` + seed; el runner se mantiene mínimo.
