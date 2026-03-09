# ─── BUILD STAGE ──────────────────────────────────────────────────────────────
FROM node:20-alpine AS base

WORKDIR /app

# Instala dependencias primero (aprovecha cache de Docker)
COPY package.json .
RUN npm install --omit=dev

# Copia el código fuente
COPY src/ ./src/

# ─── PRODUCTION ───────────────────────────────────────────────────────────────
EXPOSE 3000

# Healthcheck interno de Docker
HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD wget -qO- http://localhost:3000/health || exit 1

CMD ["node", "src/index.js"]