/**
 * Centralized Logging System
 * 
 * Provides leveled logging with PII sanitization and environment-aware output.
 * All application logging should go through this module.
 */

import { env } from '../config/env'

// Log levels in order of severity
export enum LogLevel {
    DEBUG = 0,
    INFO = 1,
    WARN = 2,
    ERROR = 3
}

interface LoggerConfig {
    level: LogLevel
    enableConsole: boolean
    enablePIISanitization: boolean
}

/**
 * Get logger configuration based on environment
 */
function getLoggerConfig(): LoggerConfig {
    const level = env.PROD ? LogLevel.WARN : LogLevel.DEBUG

    return {
        level,
        enableConsole: true,
        enablePIISanitization: true
    }
}

// Config is called dynamically to allow for environment changes in tests

/**
 * PII Sanitization - removes potentially sensitive information
 */
function sanitize(data: any, visited = new WeakSet()): any {
    if (data === null) {
        return '[null]'
    }

    if (data === undefined) {
        return '[undefined]'
    }

    if (typeof data === 'string') {
        return sanitizeString(data)
    }

    if (typeof data === 'number' || typeof data === 'boolean') {
        return String(data)
    }

    if (data && typeof data === 'object') {
        // Handle circular references
        if (visited.has(data)) {
            return '[Circular]'
        }
        visited.add(data)

        if (Array.isArray(data)) {
            return data.map(item => sanitize(item, visited))
        }

        const sanitized: any = {}
        for (const [key, value] of Object.entries(data)) {
            // Skip or sanitize sensitive keys
            if (isSensitiveKey(key)) {
                sanitized[key] = '[REDACTED]'
            } else {
                sanitized[key] = sanitize(value, visited)
            }
        }
        return sanitized
    }

    // For other types (functions, symbols, etc.)
    return String(data)
}

/**
 * Sanitize string content - remove VIN-like patterns and other PII
 */
function sanitizeString(str: string): string {
    return str
        // VIN patterns (17 characters, alphanumeric, no I/O/Q) - handle first to avoid conflicts
        .replace(/\b[A-HJ-NPR-Z0-9]{17}\b/g, '[VIN]')

        // Email addresses - handle early to avoid conflicts
        .replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g, '[EMAIL]')

        // Phone numbers (handle before license plates to avoid conflicts)
        // US format with country code
        .replace(/\+1[-\s]\d{3}[-\s]\d{3}[-\s]\d{4}/g, '[PHONE]')
        // US format with parentheses
        .replace(/\(\d{3}\)\s?\d{3}[-\s]\d{4}/g, '[PHONE]')
        // US format with dots or spaces
        .replace(/\b\d{3}[\.\s]\d{3}[\.\s]\d{4}\b/g, '[PHONE]')
        // Israeli format
        .replace(/\b0[2-9]\d{8}\b/g, '[PHONE]')
        .replace(/\b\+972[2-9]\d{8}\b/g, '[PHONE]')

        // Israeli license plate patterns (after phone numbers to avoid conflicts)
        .replace(/\b\d{3}[-]\d{2}[-]\d{2,3}\b/g, '[LICENSE_PLATE]')
        .replace(/\b\d{2}[-]\d{3}[-]\d{2}\b/g, '[LICENSE_PLATE]')
        .replace(/\b\d{7,8}(?![.\d])\b/g, '[LICENSE_PLATE]') // negative lookahead to avoid phone conflicts
}

/**
 * Check if a key is potentially sensitive
 */
function isSensitiveKey(key: string): boolean {
    const sensitiveKeys = [
        'vin', 'chassis', 'chassisNumber', 'chassis_number',
        'licenseNumber', 'license_number', 'license',
        'email', 'phone', 'phoneNumber', 'phone_number',
        'password', 'token', 'secret', 'key',
        'apiKey', 'api_key', 'authToken', 'auth_token'
    ]

    return sensitiveKeys.some(sensitiveKey =>
        key.toLowerCase().includes(sensitiveKey.toLowerCase())
    )
}

/**
 * Format log message with timestamp and level
 */
function formatMessage(level: LogLevel, component: string, message: string): string {
    const timestamp = new Date().toISOString()
    const levelStr = LogLevel[level].padEnd(5)
    return `[${timestamp}] ${levelStr} [${component}] ${message}`
}

/**
 * Core logging function
 */
function log(level: LogLevel, component: string, message: string, data?: any): void {
    const config = getLoggerConfig()

    // Check if we should log at this level
    if (level < config.level) {
        return
    }

    // Sanitize data if enabled
    const sanitizedData = config.enablePIISanitization && data ? sanitize(data) : data

    // Sanitize message if enabled
    const sanitizedMessage = config.enablePIISanitization ? sanitize(message) : message

    // Format message
    const formattedMessage = formatMessage(level, component, sanitizedMessage)

    // Log to console if enabled
    if (config.enableConsole) {
        const consoleMethod = getConsoleMethod(level)
        if (sanitizedData !== undefined) {
            consoleMethod(formattedMessage, sanitizedData)
        } else {
            consoleMethod(formattedMessage)
        }
    }

    // In production, you could add remote logging here
    // e.g., send ERROR level logs to a monitoring service
}

/**
 * Get appropriate console method for log level
 */
function getConsoleMethod(level: LogLevel): typeof console.log {
    switch (level) {
        case LogLevel.DEBUG:
            return console.debug
        case LogLevel.INFO:
            return console.info
        case LogLevel.WARN:
            return console.warn
        case LogLevel.ERROR:
            return console.error
        default:
            return console.log
    }
}

/**
 * Exported logging functions
 */
export const logger = {
    debug: (component: string, message: string, data?: any) =>
        log(LogLevel.DEBUG, component, message, data),

    info: (component: string, message: string, data?: any) =>
        log(LogLevel.INFO, component, message, data),

    warn: (component: string, message: string, data?: any) =>
        log(LogLevel.WARN, component, message, data),

    error: (component: string, message: string, data?: any) =>
        log(LogLevel.ERROR, component, message, data),
}

/**
 * Component-specific loggers for easier usage
 */
export function createLogger(component: string) {
    return {
        debug: (message: string, data?: any) => logger.debug(component, message, data),
        info: (message: string, data?: any) => logger.info(component, message, data),
        warn: (message: string, data?: any) => logger.warn(component, message, data),
        error: (message: string, data?: any) => logger.error(component, message, data),
    }
}

/**
 * Standalone sanitization function for external use
 */
export { sanitize }

/**
 * Test the logging system in development
 */
if (env.DEV) {
    const config = getLoggerConfig()
    logger.debug('Logger', 'Centralized logging system initialized', {
        level: LogLevel[config.level],
        piSanitization: config.enablePIISanitization ? 'true' : 'false'
    })
}
