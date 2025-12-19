import { logger } from './logger.util'

/**
 * Validate environment variables for security
 */
export function validateEnvironment(): void {
  const required = ['DATABASE_URL', 'JWT_SECRET']
  const missing: string[] = []

  for (const key of required) {
    if (!process.env[key]) {
      missing.push(key)
    }
  }

  if (missing.length > 0) {
    logger.error('Missing required environment variables', { missing })
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`)
  }

  // Production-specific validations
  if (process.env.NODE_ENV === 'production') {
    // Check JWT secret strength
    if (process.env.JWT_SECRET && process.env.JWT_SECRET.length < 32) {
      logger.error('JWT_SECRET is too short for production (minimum 32 characters)')
      throw new Error('JWT_SECRET must be at least 32 characters in production')
    }

    // Check for default/weak values
    const weakSecrets = [
      'your-secret-key-here',
      'change-this',
      'secret',
      '12345',
      'password',
    ]

    for (const weak of weakSecrets) {
      if (process.env.JWT_SECRET?.includes(weak)) {
        logger.error('JWT_SECRET contains weak/default value')
        throw new Error('JWT_SECRET must be changed from default value in production')
      }
    }

    // Warn about missing optional but recommended variables
    const recommended = [
      'JWT_REFRESH_SECRET',
      'ALLOWED_ORIGINS',
    ]

    for (const key of recommended) {
      if (!process.env[key]) {
        logger.warn(`Recommended environment variable not set: ${key}`)
      }
    }
  }

  logger.info('Environment validation passed')
}

/**
 * Sanitize sensitive data from logs
 */
export function sanitizeForLog(data: any): any {
  const sensitive = ['password', 'token', 'secret', 'apiKey', 'api_key']
  
  if (typeof data !== 'object' || data === null) {
    return data
  }

  const sanitized = Array.isArray(data) ? [...data] : { ...data }

  for (const key in sanitized) {
    if (sensitive.some(s => key.toLowerCase().includes(s))) {
      sanitized[key] = '***REDACTED***'
    } else if (typeof sanitized[key] === 'object') {
      sanitized[key] = sanitizeForLog(sanitized[key])
    }
  }

  return sanitized
}

/**
 * Generate secure Content-Security-Policy nonce
 */
export function generateCSPNonce(): string {
  return Buffer.from(crypto.getRandomValues(new Uint8Array(16))).toString('base64')
}

export default {
  validateEnvironment,
  sanitizeForLog,
  generateCSPNonce,
}
