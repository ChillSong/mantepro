# MantePro

Sistema web para el registro, asignación y seguimiento de reportes de mantenimiento
institucional (aulas, laboratorios, sanitarios, áreas comunes y edificios administrativos).

## Stack

- **Next.js 16** (App Router) + **React 19**
- **Prisma 6** sobre **MySQL 8**
- **NextAuth v5** (credenciales, roles STAFF / ADMIN / TECNICO)
- **Tailwind CSS 4** + componentes Radix (shadcn/ui)
- **Zustand** + **React Hook Form** + **Zod**
- Gráficas con **Recharts**, exportación con **xlsx**

## Módulos

| Módulo | Ruta | Función |
|--------|------|---------|
| Reportes      | `/reportes`    | Alta de incidencias, evaluación, borradores |
| Seguimiento   | `/reportes/:id`| Cambio de estado, asignación, bitácora |
| Edificios     | `/edificios`   | Grupos, espacios y tipos de espacio |
| Personal      | `/personal`    | Usuarios y técnicos |
| Indicadores   | `/analiticas`  | KPIs, métricas por edificio, tiempos de atención |

## Puesta en marcha (local)

```bash
cp .env.example .env       # define AUTH_SECRET y DATABASE_URL
npm install
npm run db:push            # crea el esquema
npm run db:seed            # carga datos base
npm run dev                # http://localhost:3000
```

## Con Docker

Todo (app + base de datos) se levanta con Docker. Ver **[DOCKER.md](./DOCKER.md)**.

## Credenciales de prueba

```
admin@mantepro.local   / admin123
staff@mantepro.local   / staff123
tecnico@mantepro.local / tecnico123
```
