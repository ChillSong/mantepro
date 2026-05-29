# syntax=docker/dockerfile:1

# ─── deps: instalar dependencias ─────────────────────────────────────────────
FROM node:22.15.0-alpine AS deps
WORKDIR /app
RUN apk add --no-cache libc6-compat
COPY package.json package-lock.json ./
RUN npm ci

# ─── builder: generar Prisma client + build Next.js ──────────────────────────
FROM node:22.15.0-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npx prisma generate
RUN npm run build

# ─── runner: imagen final (output standalone) ────────────────────────────────
FROM node:22.15.0-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

RUN addgroup --system --gid 1001 nodejs \
  && adduser --system --uid 1001 nextjs

# Salida standalone de Next: incluye solo lo necesario para correr.
# El client + engine de Prisma viaja dentro de .next/standalone vía
# outputFileTracingIncludes (ver next.config.ts). La creación de tablas y
# el seed los hace el servicio 'migrate' del docker-compose (stage builder).
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs
EXPOSE 3000
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

CMD ["node", "server.js"]
