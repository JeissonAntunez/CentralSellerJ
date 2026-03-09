import { createProxyMiddleware } from 'http-proxy-middleware'

// ─── PROXY FACTORY ────────────────────────────────────────────────────────────
// Crea un proxy middleware que reenvía la request al servicio destino.
// Agrega headers de trazabilidad y maneja errores de conexión.

export const createServiceProxy = (targetUrl) => {
  return createProxyMiddleware({
    target: targetUrl,
    changeOrigin: true,

    on: {
      // Agrega headers de trazabilidad antes de reenviar
      proxyReq: (proxyReq, req) => {
        proxyReq.setHeader('x-request-id', crypto.randomUUID())
        proxyReq.setHeader('x-forwarded-by', 'api-gateway')
        proxyReq.setHeader('x-proxy-target', targetUrl)

        // Si el body fue parseado por express, hay que reescribirlo
        if (req.body && ['POST', 'PUT', 'PATCH'].includes(req.method)) {
          const bodyData = JSON.stringify(req.body)
          proxyReq.setHeader('Content-Type', 'application/json')
          proxyReq.setHeader('Content-Length', Buffer.byteLength(bodyData))
          proxyReq.write(bodyData)
        }
      },

      // Log de respuesta
      proxyRes: (proxyRes, req) => {
        const status = proxyRes.statusCode
        const emoji = status >= 500 ? '❌' : status >= 400 ? '⚠️' : '✅'
        console.log(`${emoji} [Gateway] ${req.method} ${req.path} → ${targetUrl} [${status}]`)
      },

      // Maneja cuando el servicio destino no está disponible
      error: (err, req, res) => {
        console.error(`❌ [Gateway] Proxy error → ${targetUrl}: ${err.message}`)
        res.status(503).json({
          success: false,
          message: 'Servicio no disponible temporalmente',
          service: 'api-gateway',
        })
      },
    },
  })
}