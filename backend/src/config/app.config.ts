export const APP_PORT = Number(process.env.PORT ?? process.env.APP_PORT ?? 4000)
export const NODE_ENV = process.env.NODE_ENV ?? 'development'
export const APP_HOST = process.env.APP_HOST ?? '0.0.0.0'
export const ALLOWED_ORIGINS = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(',').map(origin => origin.trim())
  : ['http://localhost:3000', 'http://localhost:5173']

export default {
  port: APP_PORT,
  host: APP_HOST,
  env: NODE_ENV,
  allowedOrigins: ALLOWED_ORIGINS,
}
