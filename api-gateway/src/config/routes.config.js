// ─── ROUTE MAP ────────────────────────────────────────────────────────────────
// Define qué rutas van a qué servicio y cuáles requieren autenticación.
//
// public: true  → el gateway NO verifica JWT (login, register)
// public: false → el gateway VERIFICA JWT antes de reenviar

export const ROUTES = [
  // ── AUTH SERVICE ────────────────────────────────────────────────────────────
  {
    prefix: '/api/auth/register',
    target: process.env.AUTH_SERVICE_URL,
    public: true,
  },
  {
    prefix: '/api/auth/login',
    target: process.env.AUTH_SERVICE_URL,
    public: true,
  },
  {
    prefix: '/api/auth/refresh-token',
    target: process.env.AUTH_SERVICE_URL,
    public: true,
  },
  {
    prefix: '/api/auth',
    target: process.env.AUTH_SERVICE_URL,
    public: false,           // /logout, /me → requieren JWT
  },

  // ── PRODUCT SERVICE ─────────────────────────────────────────────────────────
  {
    prefix: '/api/products',
    target: process.env.PRODUCT_SERVICE_URL,
    public: false,
  },

  // ── CHANNEL SERVICE ─────────────────────────────────────────────────────────
  {
    prefix: '/api/channels',
    target: process.env.CHANNEL_SERVICE_URL,
    public: false,
  },
]