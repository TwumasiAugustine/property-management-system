import { Request, Response, NextFunction } from 'express'
import { logger } from '../utils/logger.util'
import { NODE_ENV } from '../../config/app.config'

export function errorHandler(err: any, req: Request, res: Response, _next: NextFunction) {
  const status = err?.status || err?.statusCode || 500
  const message = err?.message || 'Internal Server Error'
  const isDevelopment = NODE_ENV === 'development'
  
  if (status >= 500) {
    logger.error('Server error', err, {
      path: req.path,
      method: req.method,
      statusCode: status,
    })
  } else {
    logger.warn('Client error', {
      message,
      statusCode: status,
      path: req.path,
      method: req.method,
    })
  }

  res.status(status).json({ 
    status: 'error', 
    message,
    ...(isDevelopment && err?.stack && { stack: err.stack }),
  })
}

export default errorHandler
