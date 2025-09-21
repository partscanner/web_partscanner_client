/**
 * HealthGate Component Tests
 * 
 * Tests the health monitoring component that checks backend availability
 * and shows maintenance UI when services are down.
 */

import React from 'react'
import { render, screen, waitFor, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import HealthGate from './HealthGate'

// Mock the i18n
const mockT = (key: string, params?: Record<string, any>) => {
    if (params) {
        return `${key}(${JSON.stringify(params)})`
    }
    return key
}

vi.mock('react-i18next', () => ({
    useTranslation: () => ({
        t: mockT,
        i18n: {
            changeLanguage: vi.fn(),
        },
    }),
}))

// Mock the config
vi.mock('../config/env', () => ({
    env: {
        PROD: false,
        DEV: true
    },
    getBackendBase: vi.fn(() => 'http://localhost:3001')
}))

// Mock lucide-react icons
vi.mock('lucide-react', () => ({
    Loader2: () => <div data-testid="loader">Loading</div>,
    AlertTriangle: () => <div data-testid="alert">Alert</div>,
    RefreshCw: () => <div data-testid="refresh">Refresh</div>
}))

// Mock global fetch
const mockFetch = vi.fn()
global.fetch = mockFetch

describe('HealthGate', () => {
    beforeEach(() => {
        vi.clearAllMocks()
        vi.useFakeTimers()
    })

    afterEach(() => {
        vi.useRealTimers()
    })

    it('renders children when backend is healthy', async () => {
        mockFetch.mockResolvedValueOnce({
            ok: true,
            json: async () => ({ ok: true, timestamp: new Date().toISOString() })
        })

        render(
            <HealthGate>
                <div data-testid="app-content">App is working!</div>
            </HealthGate>
        )

        await waitFor(() => {
            expect(screen.getByTestId('app-content')).toBeInTheDocument()
        })

        expect(mockFetch).toHaveBeenCalledWith('http://localhost:3001/health')
    })

    it('shows maintenance screen when backend is unhealthy', async () => {
        mockFetch.mockResolvedValueOnce({
            ok: false,
            status: 503
        })

        render(
            <HealthGate>
                <div data-testid="app-content">App is working!</div>
            </HealthGate>
        )

        await waitFor(() => {
            expect(screen.getByText('health.maintenance.title')).toBeInTheDocument()
        })

        expect(screen.queryByTestId('app-content')).not.toBeInTheDocument()
    })

    it('shows maintenance screen when backend is unreachable', async () => {
        mockFetch.mockRejectedValueOnce(new Error('Network error'))

        render(
            <HealthGate>
                <div data-testid="app-content">App is working!</div>
            </HealthGate>
        )

        await waitFor(() => {
            expect(screen.getByText('health.maintenance.title')).toBeInTheDocument()
        })

        expect(screen.queryByTestId('app-content')).not.toBeInTheDocument()
    })

    it('shows loading state initially', () => {
        mockFetch.mockImplementation(() => new Promise(() => { })) // Never resolves

        render(
            <HealthGate>
                <div data-testid="app-content">App is working!</div>
            </HealthGate>
        )

        expect(screen.getByText('health.checking.title')).toBeInTheDocument()
        expect(screen.queryByTestId('app-content')).not.toBeInTheDocument()
    })

    it('retries health check on retry button click', async () => {
        // First call fails
        mockFetch.mockResolvedValueOnce({
            ok: false,
            status: 500
        })

        render(
            <HealthGate>
                <div data-testid="app-content">App is working!</div>
            </HealthGate>
        )

        await waitFor(() => {
            expect(screen.getByText('health.maintenance.title')).toBeInTheDocument()
        })

        // Second call succeeds
        mockFetch.mockResolvedValueOnce({
            ok: true,
            json: async () => ({ ok: true, timestamp: new Date().toISOString() })
        })

        const retryButton = screen.getByText('health.maintenance.retryButton')
        fireEvent.click(retryButton)

        await waitFor(() => {
            expect(screen.getByTestId('app-content')).toBeInTheDocument()
        })

        expect(mockFetch).toHaveBeenCalledTimes(2)
    })

    it('implements exponential backoff for automatic retries', async () => {
        mockFetch
            .mockResolvedValueOnce({ ok: false, status: 503 })
            .mockResolvedValueOnce({ ok: false, status: 503 })
            .mockResolvedValueOnce({
                ok: true,
                json: async () => ({ ok: true, timestamp: new Date().toISOString() })
            })

        render(
            <HealthGate>
                <div data-testid="app-content">App is working!</div>
            </HealthGate>
        )

        // Wait for initial health check to fail
        await waitFor(() => {
            expect(screen.getByText('health.maintenance.title')).toBeInTheDocument()
        })

        expect(mockFetch).toHaveBeenCalledTimes(1)

        // Fast-forward through first retry delay (2000ms)
        vi.advanceTimersByTime(2000)

        await waitFor(() => {
            expect(mockFetch).toHaveBeenCalledTimes(2)
        })

        // Fast-forward through second retry delay (4000ms)
        vi.advanceTimersByTime(4000)

        await waitFor(() => {
            expect(mockFetch).toHaveBeenCalledTimes(3)
            expect(screen.getByTestId('app-content')).toBeInTheDocument()
        })
    })

    it('stops retrying after maximum attempts', async () => {
        mockFetch.mockResolvedValue({
            ok: false,
            status: 503
        })

        render(
            <HealthGate>
                <div data-testid="app-content">App is working!</div>
            </HealthGate>
        )

        // Wait for initial check
        await waitFor(() => {
            expect(screen.getByText('health.maintenance.title')).toBeInTheDocument()
        })

        // Fast-forward through all retry delays
        vi.advanceTimersByTime(2000) // First retry
        await waitFor(() => expect(mockFetch).toHaveBeenCalledTimes(2))

        vi.advanceTimersByTime(4000) // Second retry
        await waitFor(() => expect(mockFetch).toHaveBeenCalledTimes(3))

        vi.advanceTimersByTime(8000) // Third retry
        await waitFor(() => expect(mockFetch).toHaveBeenCalledTimes(4))

        // Should not retry again (max 3 retries)
        vi.advanceTimersByTime(16000)
        await waitFor(() => expect(mockFetch).toHaveBeenCalledTimes(4))
    })

    it('respects 5-second timeout for health checks', async () => {
        mockFetch.mockImplementation(() =>
            new Promise(resolve => setTimeout(resolve, 10000)) // 10 second delay
        )

        render(
            <HealthGate>
                <div data-testid="app-content">App is working!</div>
            </HealthGate>
        )

        // Fast-forward past the 5-second timeout
        vi.advanceTimersByTime(5001)

        await waitFor(() => {
            expect(screen.getByText('health.maintenance.title')).toBeInTheDocument()
        })
    })

    it('displays maintenance information correctly', async () => {
        mockFetch.mockRejectedValueOnce(new Error('Service unavailable'))

        render(
            <HealthGate>
                <div data-testid="app-content">App is working!</div>
            </HealthGate>
        )

        await waitFor(() => {
            expect(screen.getByText('health.maintenance.title')).toBeInTheDocument()
        })

        // Check all maintenance UI elements
        expect(screen.getByText('health.maintenance.message')).toBeInTheDocument()
        expect(screen.getByText('health.maintenance.retryButton')).toBeInTheDocument()
        expect(screen.getByText('health.maintenance.statusMessage')).toBeInTheDocument()
    })

    it('handles health check response parsing errors', async () => {
        mockFetch.mockResolvedValueOnce({
            ok: true,
            json: async () => { throw new Error('Invalid JSON') }
        })

        render(
            <HealthGate>
                <div data-testid="app-content">App is working!</div>
            </HealthGate>
        )

        await waitFor(() => {
            expect(screen.getByText('health.maintenance.title')).toBeInTheDocument()
        })
    })

    it('shows loading state during retry', async () => {
        // Initial health check fails
        mockFetch.mockResolvedValueOnce({
            ok: false,
            status: 503
        })

        render(
            <HealthGate>
                <div data-testid="app-content">App is working!</div>
            </HealthGate>
        )

        await waitFor(() => {
            expect(screen.getByText('health.maintenance.title')).toBeInTheDocument()
        })

        // Mock a slow retry
        mockFetch.mockImplementation(() =>
            new Promise(resolve =>
                setTimeout(() => resolve({
                    ok: true,
                    json: async () => ({ ok: true })
                }), 1000)
            )
        )

        const retryButton = screen.getByText('health.maintenance.retryButton')
        fireEvent.click(retryButton)

        // Should show checking state during retry
        expect(screen.getByText('health.checking.title')).toBeInTheDocument()

        // Fast-forward to complete the retry
        vi.advanceTimersByTime(1000)

        await waitFor(() => {
            expect(screen.getByTestId('app-content')).toBeInTheDocument()
        })
    })

    it('cleans up timers when component unmounts', async () => {
        mockFetch.mockResolvedValue({
            ok: false,
            status: 503
        })

        const { unmount } = render(
            <HealthGate>
                <div data-testid="app-content">App is working!</div>
            </HealthGate>
        )

        await waitFor(() => {
            expect(screen.getByText('health.maintenance.title')).toBeInTheDocument()
        })

        const clearTimeoutSpy = vi.spyOn(global, 'clearTimeout')

        unmount()

        expect(clearTimeoutSpy).toHaveBeenCalled()
    })

    it('uses correct backend URL from config', async () => {
        const mockBackendBase = 'https://api.production.com'

        // Re-mock the config for this test
        vi.doMock('../config/env', () => ({
            getBackendBase: vi.fn(() => mockBackendBase)
        }))

        mockFetch.mockResolvedValueOnce({
            ok: true,
            json: async () => ({ ok: true })
        })

        render(
            <HealthGate>
                <div>Test</div>
            </HealthGate>
        )

        await waitFor(() => {
            expect(mockFetch).toHaveBeenCalledWith(`${mockBackendBase}/health`)
        })
    })
})
