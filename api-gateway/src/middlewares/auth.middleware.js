import jwt from 'jsonwebtoken'
import redis from '../config/redis.js'

// ─── AUTH MIDDLEWARE ──────────────────────────────────────────────────────────
// Valida el JWT antes de reenviar la request al servicio destino.
// Si el token es válido, inyecta el usuario en el header X-User
// para que el servicio destino lo use sin re-verificar.

export const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization

    if (!authHeader?.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Token de acceso requerido',
        service: 'api-gateway'
      })
    }

    const token = authHeader.split(' ')[1]

    // Check if token is blacklisted in Redis (logout)
    const isBlacklisted = await redis.get(`blacklist:${token}`)
    if (isBlacklisted) {
      return res.status(401).json({
        success: false,
        message: 'Token revocado',
        service: 'api-gateway'
      })
    }

    // Verify JWT
    const decoded = jwt.verify(token, process.env.JWT_SECRET)

    // Inject user info as headers for downstream services
    // Services trust these headers because only the gateway sets them
    req.headers['x-user-id']    = decoded.id
    req.headers['x-user-email'] = decoded.email
    req.headers['x-user-plan']  = decoded.plan

    next()
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token expirado',
        service: 'api-gateway'
      })
    }
    return res.status(401).json({
      success: false,
      message: 'Token inválido',
      service: 'api-gateway'
    })
  }
}