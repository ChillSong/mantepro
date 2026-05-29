import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Salida autocontenida para imagen Docker mínima (ver Dockerfile)
  output: 'standalone',
  // Fuerza incluir el motor de consultas de Prisma en el bundle standalone:
  // el .so.node se carga por ruta dinámica y el tracing de Next puede omitirlo.
  outputFileTracingIncludes: {
    '/**': ['./src/generated/prisma/**/*'],
  },
};

export default nextConfig;
