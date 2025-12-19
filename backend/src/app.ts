import 'dotenv/config'
import express from 'express'
import helmet from 'helmet'
import compression from 'compression'
import cors from 'cors'
import morgan from 'morgan'
import hpp from 'hpp'
import { json, urlencoded } from 'express'
import { NODE_ENV, ALLOWED_ORIGINS } from './config/app.config'
import { errorHandler } from './shared/middleware/errorHandler.middleware'
import { apiLimiter } from './shared/middleware/rateLimit.middleware'
import { logger } from './shared/utils/logger.util'

const app = express()

// Trust proxy (important for rate limiting and getting correct IPs behind proxies/load balancers)
app.set('trust proxy', 1)

// Security middleware with comprehensive helmet configuration
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        scriptSrc: ["'self'"],
        imgSrc: ["'self'", 'data:', 'https:'],
      },
    },
    hsts: {
      maxAge: 31536000, // 1 year
      includeSubDomains: true,
      preload: true,
    },
    frameguard: { action: 'deny' },
    noSniff: true,
    xssFilter: true,
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
  })
)

// Rate limiting
app.use(apiLimiter)

// HTTP Parameter Pollution protection
app.use(hpp())

// CORS with strict configuration
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (mobile apps, Postman, etc.)
      if (!origin) return callback(null, true)
      
      if (ALLOWED_ORIGINS.includes(origin)) {
        callback(null, true)
      } else {
        logger.warn('Blocked CORS request from unauthorized origin', { origin })
        callback(new Error('Not allowed by CORS'))
      }
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    credentials: true,
    maxAge: 86400, // 24 hours
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
)

// Compression
app.use(compression())

// Body parsers with size limits
app.use(json({ limit: '5mb' }))
app.use(urlencoded({ extended: true, limit: '5mb' }))

// Logging
if (NODE_ENV !== 'test') {
  app.use(morgan('combined', {
    stream: {
      write: (message: string) => logger.http(message.trim())
    }
  }))
}

// Health
app.get('/healthz', (_req, res) => res.json({ ok: true }))

app.use(errorHandler)

export default app
