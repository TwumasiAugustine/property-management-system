import rateLimit from 'express-rate-limit'
import { logger } from '../utils/logger.util'

// General API rate limiter - 100 requests per 15 minutes
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    logger.warn('Rate limit exceeded', {
      ip: req.ip,
      path: req.path,
    })
    res.status(429).json({
      status: 'error',
      message: 'Too many requests from this IP, please try again later.',
    })
  },
})

// Stricter rate limiter for auth routes - 5 requests per 15 minutes
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5,
  message: 'Too many authentication attempts, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true, // Don't count successful requests
  handler: (req, res) => {
    logger.warn('Auth rate limit exceeded', {
      ip: req.ip,
      path: req.path,
    })
    res.status(429).json({
      status: 'error',
      message: 'Too many authentication attempts, please try again later.',
    })
  },
})

export default apiLimiter