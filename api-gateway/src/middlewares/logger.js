import morgan from 'morgan'
import winston from 'winston'

const logger = winston.createLogger({
  transports: [new winston.transports.Console({
    format: winston.format.combine(
      winston.format.colorize(),
      winston.format.simple()
    )
  })]
})

// Morgan stream → Winston
const stream = {
  write: (message) => logger.http(message.trim())
}

// Format: METHOD /path → SERVICE_URL [status] Xms
morgan.token('target', (req) => req.headers['x-proxy-target'] || '-')

export const requestLogger = morgan(
  '[:date[clf]] :method :url → :target :status :res[content-length]b - :response-time ms',
  { stream }
)