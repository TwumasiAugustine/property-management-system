/* eslint-disable no-console */
import { NODE_ENV } from '../../config/app.config'

type LogLevel = 'info' | 'warn' | 'error' | 'debug'

// ANSI color codes
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  dim: '\x1b[2m',
  
  // Foreground colors
  black: '\x1b[30m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  white: '\x1b[37m',
  gray: '\x1b[90m',
  
  // Background colors
  bgRed: '\x1b[41m',
  bgGreen: '\x1b[42m',
  bgYellow: '\x1b[43m',
  bgBlue: '\x1b[44m',
}

class Logger {
  private isDevelopment = NODE_ENV === 'development'
  private isTest = NODE_ENV === 'test'

  private colorize(text: string, color: string): string {
    return `${color}${text}${colors.reset}`
  }

  private formatMessage(level: LogLevel, message: string, meta?: any): string {
    const timestamp = this.colorize(new Date().toISOString(), colors.gray)
    const metaStr = meta ? ` ${this.colorize(JSON.stringify(meta), colors.dim)}` : ''
    
    let levelColor: string
    let levelText: string
    
    switch (level) {
      case 'info':
        levelColor = colors.cyan
        levelText = 'INFO'
        break
      case 'warn':
        levelColor = colors.yellow
        levelText = 'WARN'
        break
      case 'error':
        levelColor = colors.red
        levelText = 'ERROR'
        break
      case 'debug':
        levelColor = colors.magenta
        levelText = 'DEBUG'
        break
    }
    
    const coloredLevel = this.colorize(`${levelText}`, `${colors.bright}${levelColor}`)
    return `[${timestamp}] ${coloredLevel}: ${message}${metaStr}`
  }

  info(message: string, meta?: any): void {
    if (this.isTest) return
    console.log(this.formatMessage('info', message, meta))
  }

  warn(message: string, meta?: any): void {
    if (this.isTest) return
    console.warn(this.formatMessage('warn', message, meta))
  }

  error(message: string, error?: Error | any, meta?: any): void {
    if (this.isTest) return
    const errorInfo = error instanceof Error 
      ? { message: error.message, stack: error.stack } 
      : error
    console.error(this.formatMessage('error', message, { ...errorInfo, ...meta }))
  }

  debug(message: string, meta?: any): void {
    if (!this.isDevelopment || this.isTest) return
    console.debug(this.formatMessage('debug', message, meta))
  }

  http(message: string, meta?: any): void {
    if (this.isTest) return
    const timestamp = this.colorize(new Date().toISOString(), colors.gray)
    const httpLabel = this.colorize('[HTTP]', `${colors.bright}${colors.green}`)
    const metaStr = meta ? ` ${this.colorize(JSON.stringify(meta), colors.dim)}` : ''
    console.log(`[${timestamp}] ${httpLabel}: ${message}${metaStr}`)
  }
}

export const logger = new Logger()
export default logger
