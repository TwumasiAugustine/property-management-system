import 'dotenv/config'
import http from 'http'
import app from './app'
import { APP_PORT, APP_HOST, NODE_ENV } from './config/app.config'
import { logger } from './shared/utils/logger.util'
import { prisma } from './config/database.config'
import { validateEnvironment } from './shared/utils/security.util'

// Validate environment variables before starting server
try {
  validateEnvironment()
} catch (error) {
  logger.error('Environment validation failed', error)
  process.exit(1)
}

const server = http.createServer(app)

server.listen(APP_PORT, APP_HOST, () => {
  logger.info(`Server running on http://${APP_HOST}:${APP_PORT}`, {
    environment: NODE_ENV,
    port: APP_PORT,
    host: APP_HOST,
    nodeVersion: process.version,
  })
})

process.on('SIGINT', async () => {
  logger.info('SIGINT received — shutting down gracefully')
  
  try {
    await prisma.$disconnect()
    logger.info('Database disconnected successfully')
  } catch (error) {
    logger.error('Error disconnecting from database', error)
  }
  
  server.close(() => {
    logger.info('Server closed')
    process.exit(0)
  })
})

process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection', reason, { promise })
})

process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception', error)
  process.exit(1)
})

export default server
