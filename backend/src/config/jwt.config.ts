import { logger } from '../shared/utils/logger.util'

export const JWT_SECRET = process.env.JWT_SECRET
export const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d'
export const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET
export const JWT_REFRESH_EXPIRES_IN = process.env.JWT_REFRESH_EXPIRES_IN || '30d'

// Validate JWT configuration on startup
if (!JWT_SECRET) {
  logger.error('JWT_SECRET is not defined in environment variables')
  throw new Error('JWT_SECRET must be defined in environment variables')
}

if (JWT_SECRET.length < 32) {
  logger.warn('JWT_SECRET is too short. Use at least 32 characters for production.')
}

if (!JWT_REFRESH_SECRET && process.env.NODE_ENV === 'production') {
  logger.warn('JWT_REFRESH_SECRET not defined. Using JWT_SECRET for refresh tokens (not recommended)')
}

export default {
  secret: JWT_SECRET,
  expiresIn: JWT_EXPIRES_IN,
  refreshSecret: JWT_REFRESH_SECRET || JWT_SECRET,
  refreshExpiresIn: JWT_REFRESH_EXPIRES_IN,
  algorithm: 'HS256' as const,
}