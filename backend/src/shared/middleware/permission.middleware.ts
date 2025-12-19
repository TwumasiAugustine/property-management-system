import { Request, Response, NextFunction } from 'express'
import { ForbiddenError } from '../exceptions/ForbiddenError'
import { UnauthorizedError } from '../exceptions/UnauthorizedError'
import { logger } from '../utils/logger.util'
import { prisma } from '../../config/database.config'

/**
 * Check if user has a specific permission
 */
export async function checkPermission(userId: string, permissionSlug: string): Promise<boolean> {
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        role: {
          include: {
            permissions: {
              include: {
                permission: true,
              },
            },
          },
        },
      },
    })

    if (!user) return false

    // Check if user's role has the permission
    const hasPermission = user.role.permissions.some(
      (rp) => rp.permission.slug === permissionSlug && rp.granted && rp.permission.isActive
    )

    return hasPermission
  } catch (error) {
    logger.error('Permission check failed', error)
    return false
  }
}

/**
 * Check if user has any of the specified permissions (OR logic)
 */
export async function checkAnyPermission(userId: string, permissionSlugs: string[]): Promise<boolean> {
  for (const slug of permissionSlugs) {
    if (await checkPermission(userId, slug)) {
      return true
    }
  }
  return false
}

/**
 * Check if user has all of the specified permissions (AND logic)
 */
export async function checkAllPermissions(userId: string, permissionSlugs: string[]): Promise<boolean> {
  for (const slug of permissionSlugs) {
    if (!(await checkPermission(userId, slug))) {
      return false
    }
  }
  return true
}

/**
 * Middleware to require specific permission
 */
export function requirePermission(...permissionSlugs: string[]) {
  return async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    if (!req.user) {
      return next(new UnauthorizedError('Authentication required'))
    }

    // Check if user has any of the required permissions
    const hasPermission = await checkAnyPermission(req.user.userId, permissionSlugs)

    if (!hasPermission) {
      logger.warn('Permission denied', {
        userId: req.user.userId,
        requiredPermissions: permissionSlugs,
        path: req.path,
        method: req.method,
      })
      return next(
        new ForbiddenError(
          `You do not have permission to perform this action. Required: ${permissionSlugs.join(' or ')}`
        )
      )
    }

    next()
  }
}

/**
 * Middleware to require all specified permissions
 */
export function requireAllPermissions(...permissionSlugs: string[]) {
  return async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    if (!req.user) {
      return next(new UnauthorizedError('Authentication required'))
    }

    const hasAllPermissions = await checkAllPermissions(req.user.userId, permissionSlugs)

    if (!hasAllPermissions) {
      logger.warn('Insufficient permissions', {
        userId: req.user.userId,
        requiredPermissions: permissionSlugs,
        path: req.path,
        method: req.method,
      })
      return next(
        new ForbiddenError(
          `You do not have all required permissions. Required: ${permissionSlugs.join(', ')}`
        )
      )
    }

    next()
  }
}

/**
 * Middleware to require specific role (backward compatibility)
 */
export function requireRoleByName(...roleNames: string[]) {
  return async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    if (!req.user) {
      return next(new UnauthorizedError('Authentication required'))
    }

    try {
      const user = await prisma.user.findUnique({
        where: { id: req.user.userId },
        include: { role: true },
      })

      if (!user || !roleNames.includes(user.role.name)) {
        logger.warn('Role access denied', {
          userId: req.user.userId,
          userRole: user?.role.name,
          requiredRoles: roleNames,
          path: req.path,
        })
        return next(new ForbiddenError('Insufficient role permissions'))
      }

      next()
    } catch (error) {
      next(error)
    }
  }
}

export default {
  checkPermission,
  checkAnyPermission,
  checkAllPermissions,
  requirePermission,
  requireAllPermissions,
  requireRoleByName,
}
