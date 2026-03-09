import rateLimit from 'express-rate-limit'

// ─── RATE LIMITERS ────────────────────────────────────────────────────────────

// Estricto para auth — previene fuerza bruta
export const authRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,   // 15 min
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Demasiados intentos de autenticación. Intenta en 15 minutos.',
    service: 'api-gateway'
  }
})

// General para el resto de rutas
export const globalRateLimit = rateLimit({
  windowMs: 60 * 1000,         // 1 min
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Demasiadas solicitudes. Intenta más tarde.',
    service: 'api-gateway'
  }
})