/**
 * Health Gate Component
 * 
 * Checks backend health on mount and renders maintenance UI if backend is unavailable.
 * Only renders children when backend health check passes.
 */

import React, { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { AlertTriangle, RefreshCw } from 'lucide-react'
import { ENV } from '../config/env'
import { createLogger } from '../utils/log'

const logger = createLogger('HealthGate')

// Debounce health check warnings to prevent log spam
let lastHealthLogTime = 0
const HEALTH_LOG_DEBOUNCE_MS = 10000 // 10 seconds

interface HealthGateProps {
    children: React.ReactNode
}

interface HealthCheckResult {
    ok: boolean
    services?: {
        amazon?: string
        ebay?: string
        temu?: string
    }
    timestamp?: string
    error?: string
}

enum HealthStatus {
    CHECKING = 'checking',
    HEALTHY = 'healthy',
    UNHEALTHY = 'unhealthy'
}

export default function HealthGate({ children }: HealthGateProps) {
    const { t } = useTranslation()
    const [healthStatus, setHealthStatus] = useState<HealthStatus>(HealthStatus.CHECKING)
    const [retryCount, setRetryCount] = useState(0)
    const [isRetrying, setIsRetrying] = useState(false)

    /**
     * Check backend health
     */
    const checkHealth = async (): Promise<HealthCheckResult> => {
        try {
            logger.debug('Checking backend health', { attempt: retryCount + 1 })

            const response = await fetch(`${ENV.apiBase}/health`, {
                method: 'GET',
                headers: {
                    'Accept': 'application/json',
                },
                credentials: 'include', // Include credentials as requested
                // Timeout after 5 seconds
                signal: AbortSignal.timeout(5000)
            })

            if (!response.ok) {
                throw new Error(`Health check failed with status: ${response.status}`)
            }

            const data = await response.json()

            // Only log success in debug mode to reduce noise
            if (ENV.nodeEnv === 'development') {
                logger.debug('Backend health check passed', {
                    services: data.services,
                    timestamp: data.timestamp
                })
            }

            return data
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Unknown error'

            // Debounce health check warnings to prevent log spam
            const now = Date.now()
            if (now - lastHealthLogTime > HEALTH_LOG_DEBOUNCE_MS) {
                logger.warn('Backend health check failed', {
                    error: errorMessage,
                    attempt: retryCount + 1,
                    apiBase: ENV.apiBase
                })
                lastHealthLogTime = now
            }

            return {
                ok: false,
                error: errorMessage
            }
        }
    }

    /**
     * Perform health check with status update
     */
    const performHealthCheck = async () => {
        const result = await checkHealth()

        if (result.ok) {
            setHealthStatus(HealthStatus.HEALTHY)
            setRetryCount(0)
        } else {
            setHealthStatus(HealthStatus.UNHEALTHY)
            setRetryCount(prev => prev + 1)
        }
    }

    /**
     * Handle retry button click
     */
    const handleRetry = async () => {
        setIsRetrying(true)
        setHealthStatus(HealthStatus.CHECKING)

        try {
            await performHealthCheck()
        } finally {
            setIsRetrying(false)
        }
    }

    /**
     * Initial health check on mount
     */
    useEffect(() => {
        performHealthCheck()
    }, [])

    /**
     * Auto-retry after failures (with exponential backoff)
     */
    useEffect(() => {
        if (healthStatus === HealthStatus.UNHEALTHY && retryCount < 3) {
            const retryDelay = Math.min(1000 * Math.pow(2, retryCount), 10000) // Max 10 seconds

            logger.debug('Scheduling health check retry', {
                delay: retryDelay,
                attempt: retryCount + 1
            })

            const timeoutId = setTimeout(() => {
                performHealthCheck()
            }, retryDelay)

            return () => clearTimeout(timeoutId)
        }
    }, [healthStatus, retryCount])

    // Show children when healthy
    if (healthStatus === HealthStatus.HEALTHY) {
        return <>{children}</>
    }

    // Show loading state while checking
    if (healthStatus === HealthStatus.CHECKING) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
                <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center">
                    <div className="flex justify-center mb-6">
                        <div className="animate-spin p-4 bg-blue-100 rounded-full" aria-hidden="true">
                            <RefreshCw className="w-8 h-8 text-blue-600" />
                        </div>
                    </div>

                    <h1 className="text-2xl font-bold text-gray-800 mb-4">
                        {t('health.checking.title')}
                    </h1>

                    <p className="text-lg text-gray-600">
                        {t('health.checking.message')}
                    </p>
                </div>
            </div>
        )
    }

    // Show maintenance UI when unhealthy
    return (
        <div
            className="min-h-screen flex items-center justify-center bg-gray-50 px-4"
            role="alert"
            aria-live="assertive"
        >
            <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center">
                <div className="flex justify-center mb-6">
                    <div className="p-4 bg-yellow-100 rounded-full" aria-hidden="true">
                        <AlertTriangle className="w-8 h-8 text-yellow-600" />
                    </div>
                </div>

                <h1 className="text-2xl font-bold text-gray-800 mb-4">
                    {t('health.maintenance.title')}
                </h1>

                <p className="text-lg text-gray-600 mb-6">
                    {t('health.maintenance.message')}
                </p>

                {retryCount > 0 && (
                    <p className="text-sm text-gray-500 mb-6">
                        {t('health.maintenance.attempts', { count: retryCount })}
                    </p>
                )}

                <button
                    onClick={handleRetry}
                    disabled={isRetrying}
                    className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white px-6 py-3 rounded-xl font-semibold flex items-center justify-center mx-auto transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                    aria-label={t('health.maintenance.retry')}
                >
                    <RefreshCw
                        className={`w-4 h-4 mr-2 ${isRetrying ? 'animate-spin' : ''}`}
                        aria-hidden="true"
                    />
                    {isRetrying ? t('health.maintenance.retrying') : t('health.maintenance.retry')}
                </button>

                <p className="text-sm text-gray-500 mt-6">
                    {t('health.maintenance.help')}
                </p>
            </div>
        </div>
    )
}
