/**
 * Log Utility Tests
 * 
 * Tests the centralized logging system including PII sanitization,
 * log levels, environment awareness, and structured formatting.
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { createLogger, sanitize } from './log'

// Mock the config module
vi.mock('../config/env', () => {
    const mockEnvRef = {
        PROD: false,
        DEV: true
    }

    return {
        env: mockEnvRef,
        getBackendBase: vi.fn(() => 'http://localhost:3001'),
        getLocale: vi.fn(() => 'he'),
        getFeatures: vi.fn(() => [])
    }
})

// Import the mock reference after mocking
import { env } from '../config/env'
const mockEnv = env

vi.mock('../config/flags', () => ({
    isPerformanceMonitoringEnabled: vi.fn(() => false),
    isAccessibilityAuditEnabled: vi.fn(() => false),
    isMockMarketplacesEnabled: vi.fn(() => false)
}))

// Mock console methods
const mockConsole = {
    debug: vi.fn(),
    info: vi.fn(),
    warn: vi.fn(),
    error: vi.fn()
}

describe('Log Utility', () => {
    beforeEach(() => {
        vi.clearAllMocks()

        // Mock console methods
        global.console = {
            ...global.console,
            ...mockConsole
        }

        // Reset environment
        vi.stubEnv('NODE_ENV', 'development')
    })

    afterEach(() => {
        vi.unstubAllEnvs()
    })

    describe('createLogger', () => {
        it('creates logger with context', () => {
            const logger = createLogger('TestComponent')

            expect(logger).toBeDefined()
            expect(typeof logger.debug).toBe('function')
            expect(typeof logger.info).toBe('function')
            expect(typeof logger.warn).toBe('function')
            expect(typeof logger.error).toBe('function')
        })

        it('logs debug messages in development', () => {
            const logger = createLogger('TestComponent')

            logger.debug('Test debug message')

            expect(mockConsole.debug).toHaveBeenCalledWith(
                expect.stringContaining('[TestComponent] Test debug message')
            )
        })

        it('logs info messages', () => {
            const logger = createLogger('TestComponent')

            logger.info('Test info message')

            expect(mockConsole.info).toHaveBeenCalledWith(
                expect.stringContaining('[TestComponent] Test info message')
            )
        })

        it('logs warning messages', () => {
            const logger = createLogger('TestComponent')

            logger.warn('Test warning message')

            expect(mockConsole.warn).toHaveBeenCalledWith(
                expect.stringContaining('[TestComponent] Test warning message')
            )
        })

        it('logs error messages', () => {
            const logger = createLogger('TestComponent')

            logger.error('Test error message')

            expect(mockConsole.error).toHaveBeenCalledWith(
                expect.stringContaining('[TestComponent] Test error message')
            )
        })

        it('includes timestamp in log messages', () => {
            const logger = createLogger('TestComponent')

            logger.info('Test message')

            expect(mockConsole.info).toHaveBeenCalledWith(
                expect.stringMatching(/^\[\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}.*\] INFO  \[TestComponent\] Test message/)
            )
        })

        it('supports additional data objects', () => {
            const logger = createLogger('TestComponent')
            const testData = { userId: 123, action: 'search' }

            logger.info('User action completed', testData)

            expect(mockConsole.info).toHaveBeenCalledWith(
                expect.stringContaining('[TestComponent] User action completed'),
                testData
            )
        })

        it('sanitizes PII in log messages', () => {
            const logger = createLogger('TestComponent')

            logger.info('User VIN is KMHF35LA3EA123456 and license plate is 123-45-678')

            expect(mockConsole.info).toHaveBeenCalledWith(
                expect.stringContaining('User VIN is [VIN] and license plate is [LICENSE_PLATE]')
            )
        })

        it('sanitizes PII in data objects', () => {
            const logger = createLogger('TestComponent')
            const testData = {
                vin: 'KMHF35LA3EA123456',
                email: 'user@example.com',
                phone: '+1-555-123-4567'
            }

            logger.info('User data', testData)

            expect(mockConsole.info).toHaveBeenCalledWith(
                expect.stringContaining('[TestComponent] User data'),
                expect.objectContaining({
                    vin: '[VIN]',
                    email: '[EMAIL]',
                    phone: '[PHONE]'
                })
            )
        })

        it('suppresses debug logs in production', () => {
            // Set production mode
            mockEnv.PROD = true
            mockEnv.DEV = false

            const logger = createLogger('TestComponent')
            logger.debug('Debug message that should not appear')

            expect(mockConsole.debug).not.toHaveBeenCalled()

            // Reset to development mode
            mockEnv.PROD = false
            mockEnv.DEV = true
        })

        it('allows all log levels in production except debug', () => {
            // Set production mode
            mockEnv.PROD = true
            mockEnv.DEV = false

            const logger = createLogger('TestComponent')

            logger.debug('Debug message')
            logger.info('Info message')
            logger.warn('Warning message')
            logger.error('Error message')

            expect(mockConsole.debug).not.toHaveBeenCalled()
            expect(mockConsole.info).toHaveBeenCalled()
            expect(mockConsole.warn).toHaveBeenCalled()
            expect(mockConsole.error).toHaveBeenCalled()

            // Reset to development mode
            mockEnv.PROD = false
            mockEnv.DEV = true
        })
    })

    describe('sanitize', () => {
        it('sanitizes VIN numbers', () => {
            const result = sanitize('Vehicle VIN: KMHF35LA3EA123456')
            expect(result).toBe('Vehicle VIN: [VIN]')
        })

        it('sanitizes multiple VIN patterns', () => {
            const input = 'VIN1: WBAPH7C51BE123456 and VIN2: JH4KA8260MC123456'
            const result = sanitize(input)
            expect(result).toBe('VIN1: [VIN] and VIN2: [VIN]')
        })

        it('sanitizes license plate numbers', () => {
            const result = sanitize('License plate: 123-45-678')
            expect(result).toBe('License plate: [LICENSE_PLATE]')
        })

        it('sanitizes various license plate formats', () => {
            const inputs = [
                'Plate: 12-345-67',
                'Plate: 123-45-678',
                'Plate: 12345678'
            ]

            inputs.forEach(input => {
                const result = sanitize(input)
                expect(result).toContain('[LICENSE_PLATE]')
            })
        })

        it('sanitizes email addresses', () => {
            const result = sanitize('Contact: user@example.com')
            expect(result).toBe('Contact: [EMAIL]')
        })

        it('sanitizes phone numbers', () => {
            const inputs = [
                'Phone: +1-555-123-4567',
                'Call: (555) 123-4567',
                'Number: 555.123.4567'
            ]

            inputs.forEach(input => {
                const result = sanitize(input)
                expect(result).toContain('[PHONE]')
            })
        })

        it('handles null and undefined inputs', () => {
            expect(sanitize(null)).toBe('[null]')
            expect(sanitize(undefined)).toBe('[undefined]')
        })

        it('handles non-string inputs', () => {
            expect(sanitize(123)).toBe('123')
            expect(sanitize(true)).toBe('true')
            expect(sanitize({ test: 'value' })).toBe('[object Object]')
        })

        it('preserves non-PII content', () => {
            const input = 'User action completed successfully for component SearchResults'
            const result = sanitize(input)
            expect(result).toBe(input)
        })

        it('handles empty strings', () => {
            expect(sanitize('')).toBe('')
        })

        it('sanitizes complex mixed content', () => {
            const input = 'User john@example.com with VIN WBAPH7C51BE123456 called +1-555-123-4567 about plate 123-45-678'
            const result = sanitize(input)
            expect(result).toBe('User [EMAIL] with VIN [VIN] called [PHONE] about plate [LICENSE_PLATE]')
        })
    })

    describe('Object sanitization', () => {
        it('sanitizes nested objects', () => {
            const logger = createLogger('TestComponent')
            const testData = {
                user: {
                    id: 123,
                    email: 'user@example.com',
                    vehicle: {
                        vin: 'KMHF35LA3EA123456',
                        plate: '123-45-678'
                    }
                }
            }

            logger.info('Complex data structure', testData)

            expect(mockConsole.info).toHaveBeenCalledWith(
                expect.any(String),
                expect.objectContaining({
                    user: expect.objectContaining({
                        id: 123,
                        email: '[EMAIL]',
                        vehicle: expect.objectContaining({
                            vin: '[VIN]',
                            plate: '[LICENSE_PLATE]'
                        })
                    })
                })
            )
        })

        it('sanitizes arrays', () => {
            const logger = createLogger('TestComponent')
            const testData = {
                emails: ['user1@example.com', 'user2@example.com'],
                vins: ['KMHF35LA3EA123456', 'WBAPH7C51BE123456']
            }

            logger.info('Array data', testData)

            expect(mockConsole.info).toHaveBeenCalledWith(
                expect.any(String),
                expect.objectContaining({
                    emails: ['[EMAIL]', '[EMAIL]'],
                    vins: ['[VIN]', '[VIN]']
                })
            )
        })

        it('handles circular references', () => {
            const logger = createLogger('TestComponent')
            const testData: any = { name: 'test' }
            testData.self = testData // Create circular reference

            expect(() => logger.info('Circular data', testData)).not.toThrow()
        })
    })

    describe('Performance', () => {
        it('handles large log messages efficiently', () => {
            const logger = createLogger('TestComponent')
            const largeMessage = 'x'.repeat(10000)

            const startTime = performance.now()
            logger.info(largeMessage)
            const endTime = performance.now()

            expect(endTime - startTime).toBeLessThan(100) // Should complete within 100ms
        })

        it('handles complex objects efficiently', () => {
            const logger = createLogger('TestComponent')
            const complexObject = {
                level1: Array(100).fill(0).map((_, i) => ({
                    id: i,
                    email: `user${i}@example.com`,
                    data: Array(10).fill(0).map((_, j) => ({ key: j, value: `value-${j}` }))
                }))
            }

            const startTime = performance.now()
            logger.info('Complex object', complexObject)
            const endTime = performance.now()

            expect(endTime - startTime).toBeLessThan(500) // Should complete within 500ms
        })
    })
})
