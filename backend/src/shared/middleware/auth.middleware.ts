import { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'
import { JWT_SECRET } from '../../config/jwt.config'
import { UnauthorizedError } from '../exceptions/UnauthorizedError'
import { logger } from '../utils/logger.util'

interface JWTPayload {
  userId: string
  email: string
  role: string
  iat?: number
  exp?: number
}

// Extend Express Request to include user
declare global {
  namespace Express {
    interface Request {
      user?: JWTPayload
    }
  }
}

/**
 * Middleware to verify JWT token and attach user to request
 */
export async function authMiddleware(
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    // Extract token from Authorization header
    const authHeader = req.headers.authorization
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedError('No token provided')
    }

    const token = authHeader.substring(7) // Remove 'Bearer ' prefix

    // Verify token
    if (!JWT_SECRET) {
      throw new Error('JWT_SECRET is not configured')
    }

    const decoded = jwt.verify(token, JWT_SECRET) as JWTPayload

    // Attach user to request
    req.user = decoded

    next()
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      logger.warn('Expired token attempt', { path: req.path })
      return next(new UnauthorizedError('Token has expired'))
    }
    
    if (error instanceof jwt.JsonWebTokenError) {
      logger.warn('Invalid token attempt', { path: req.path })
      return next(new UnauthorizedError('Invalid token'))
    }

    next(error)
  }
}

/**
 * Middleware to check if user has required role
 */
export function requireRole(...roles: string[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(new UnauthorizedError('Authentication required'))
    }

    if (!roles.includes(req.user.role)) {
      logger.warn('Unauthorized role access attempt', {
        userId: req.user.userId,
        userRole: req.user.role,
        requiredRoles: roles,
        path: req.path,
      })
      return next(new UnauthorizedError('Insufficient permissions'))
    }

    next()
  }
}

/**
 * Optional auth middleware - doesn't fail if no token, but attaches user if valid token exists
 */
export async function optionalAuth(
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization
    
    if (authHeader && authHeader.startsWith('Bearer ') && JWT_SECRET) {
      const token = authHeader.substring(7)
      const decoded = jwt.verify(token, JWT_SECRET) as JWTPayload
      req.user = decoded
    }
  } catch (error) {
    // Silently ignore invalid tokens for optional auth
  }
  
  next()
}

export default authMiddleware
