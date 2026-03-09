import 'dotenv/config'
import express from 'express'
import helmet from 'helmet'
import cors from 'cors'
import redis from './config/redis.js'
import { ROUTES } from './config/routes.config.js'
import { authMiddleware } from './middlewares/auth.middleware.js'
import { authRateLimit, globalRateLimit } from './middlewares/rateLimit.js'
import { requestLogger } from './middlewares/logger.js'
import { createServiceProxy } from './proxy/proxy.js'

const app = express()
const PORT = process.env.PORT || 3000

// ─── SECURITY ─────────────────────────────────────────────────────────────────
app.use(helmet())
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3001',
  credentials: true,
}))
app.use(globalRateLimit)
app.use(requestLogger)

// ─── BODY PARSING ─────────────────────────────────────────────────────────────
// Necesario para reescribir el body en el proxy
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true }))

// ─── HEALTH CHECK ─────────────────────────────────────────────────────────────
app.get('/health', async (req, res) => {
  const services = {
    auth:     process.env.AUTH_SERVICE_URL,
    products: process.env.PRODUCT_SERVICE_URL,
    channels: process.env.CHANNEL_SERVICE_URL,
  }

  // Ping Redis
  let redisOk = false
  try {
    await redis.ping()
    redisOk = true
  } catch {}

  res.json({
    status: 'ok',
    service: 'api-gateway',
    timestamp: new Date().toISOString(),
    redis: redisOk ? 'connected' : 'disconnected',
    downstream: services,
  })
})

// ─── DYNAMIC ROUTE REGISTRATION ──────────────────────────────────────────────
// Lee el mapa de rutas y registra cada una con o sin auth middleware.
// Orden importa: rutas más específicas primero (auth/login antes que auth/).

for (const route of ROUTES) {
  const middlewares = []

  // Rate limit estricto solo en auth pública
  if (route.public && route.prefix.includes('/auth')) {
    middlewares.push(authRateLimit)
  }

  // JWT validation solo en rutas privadas
  if (!route.public) {
    middlewares.push(authMiddleware)
  }

  // Proxy al servicio destino
  middlewares.push(createServiceProxy(route.target))

  app.use(route.prefix, ...middlewares)

  const visibility = route.public ? '🔓 public' : '🔐 protected'
  console.log(`  ${visibility}  ${route.prefix} → ${route.target}`)
}

// ─── 404 ──────────────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Ruta no encontrada: ${req.method} ${req.path}`,
    service: 'api-gateway'
  })
})

// ─── START ────────────────────────────────────────────────────────────────────
app.listen(PORT, async () => {
  await redis.connect()
  console.log(`\n🚀 API Gateway running on http://localhost:${PORT}`)
  console.log(`📋 Routes registered:`)
})

export default app