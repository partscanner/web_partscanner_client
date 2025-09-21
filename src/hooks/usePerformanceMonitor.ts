import { useEffect, useRef, useCallback } from 'react'
import { isPerfMonitoringEnabled } from '../config/flags'

interface PerformanceMetrics {
    renderCount: number
    mountTime: number
    lastRenderTime: number
    averageRenderTime: number
}

interface UsePerformanceMonitorOptions {
    componentName?: string
    threshold?: number // Warn if render time exceeds this (ms)
    enabled?: boolean  // Enable/disable monitoring
}

/**
 * Performance monitoring hook for tracking render performance
 * Only logs in development environment
 */
export function usePerformanceMonitor(
    options: UsePerformanceMonitorOptions = {}
) {
    const {
        componentName = 'Component',
        threshold = 16, // 60fps = 16.67ms per frame
        enabled = isPerfMonitoringEnabled()
    } = options

    const metricsRef = useRef<PerformanceMetrics>({
        renderCount: 0,
        mountTime: 0,
        lastRenderTime: 0,
        averageRenderTime: 0
    })

    const renderStartTimeRef = useRef<number>(0)
    const renderTimesRef = useRef<number[]>([])

    // Record render start time
    if (enabled) {
        renderStartTimeRef.current = performance.now()
    }

    // Increment render count on every render
    useEffect(() => {
        if (!enabled) return

        const renderEndTime = performance.now()
        const renderTime = renderEndTime - renderStartTimeRef.current

        metricsRef.current.renderCount++
        metricsRef.current.lastRenderTime = renderTime

        // Keep track of render times for average calculation
        renderTimesRef.current.push(renderTime)

        // Keep only last 10 render times for rolling average
        if (renderTimesRef.current.length > 10) {
            renderTimesRef.current.shift()
        }

        // Calculate average render time
        const sum = renderTimesRef.current.reduce((acc, time) => acc + time, 0)
        metricsRef.current.averageRenderTime = sum / renderTimesRef.current.length

        // Warn if render time exceeds threshold
        if (renderTime > threshold) {
            console.warn(
                `🐌 [Performance] ${componentName} render took ${renderTime.toFixed(2)}ms (threshold: ${threshold}ms)`
            )
        }

        // Log periodic performance stats
        if (metricsRef.current.renderCount % 20 === 0) {
            console.log(
                `📊 [Performance] ${componentName} Stats:`,
                {
                    renders: metricsRef.current.renderCount,
                    lastRender: `${renderTime.toFixed(2)}ms`,
                    avgRender: `${metricsRef.current.averageRenderTime.toFixed(2)}ms`,
                    mountTime: `${(performance.now() - metricsRef.current.mountTime).toFixed(2)}ms ago`
                }
            )
        }
    })

    // Record mount time
    useEffect(() => {
        if (!enabled) return

        metricsRef.current.mountTime = performance.now()
        console.log(`🚀 [Performance] ${componentName} mounted`)

        return () => {
            console.log(
                `💀 [Performance] ${componentName} unmounted after ${metricsRef.current.renderCount} renders`
            )
        }
    }, [enabled, componentName])

    // Utility to log current metrics
    const logMetrics = useCallback(() => {
        if (!enabled) return

        console.log(`📊 [Performance] ${componentName} Current Metrics:`, {
            renderCount: metricsRef.current.renderCount,
            lastRenderTime: `${metricsRef.current.lastRenderTime.toFixed(2)}ms`,
            averageRenderTime: `${metricsRef.current.averageRenderTime.toFixed(2)}ms`,
            mountTime: `${metricsRef.current.mountTime}ms`,
            isHealthy: metricsRef.current.averageRenderTime < threshold
        })
    }, [enabled, componentName, threshold])

    // Utility to measure a specific operation
    const measureOperation = useCallback((operationName: string, operation: () => void) => {
        if (!enabled) return operation()

        const startTime = performance.now()
        operation()
        const endTime = performance.now()
        const duration = endTime - startTime

        console.log(`⏱️ [Performance] ${componentName}.${operationName}: ${duration.toFixed(2)}ms`)

        if (duration > threshold) {
            console.warn(`🐌 [Performance] Slow operation: ${componentName}.${operationName}`)
        }
    }, [enabled, componentName, threshold])

    // Return metrics and utilities
    return {
        metrics: metricsRef.current,
        logMetrics,
        measureOperation,
        isHealthy: metricsRef.current.averageRenderTime < threshold
    }
}
