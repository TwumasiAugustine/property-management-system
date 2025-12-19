import 'dotenv/config'
import { PrismaClient } from '../database/prisma/generated/client'
import { PrismaPg } from '@prisma/adapter-pg'
import { Pool } from 'pg'
import { logger } from '../shared/utils/logger.util'

const connectionString = process.env.DATABASE_URL

if (!connectionString) {
  logger.error('DATABASE_URL is not defined in environment variables')
  throw new Error('DATABASE_URL is not defined in environment variables')
}

logger.info('Initializing database connection...')

const pool = new Pool({ connectionString })
const adapter = new PrismaPg(pool)

export const prisma = new PrismaClient({ 
  adapter,
  log: [
    { level: 'query', emit: 'event' },
    { level: 'error', emit: 'event' },
    { level: 'warn', emit: 'event' },
  ],
})

prisma.$on('query', (e: any) => {
  logger.debug('Query', { query: e.query, duration: `${e.duration}ms` })
})

prisma.$on('error', (e: any) => {
  logger.error('Database error', e)
})

prisma.$on('warn', (e: any) => {
  logger.warn('Database warning', e)
})

pool.on('error', (err) => {
  logger.error('Unexpected database pool error', err)
})

logger.info('Database connection configured successfully')

export default prisma
