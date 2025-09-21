/**
 * BackoffFetch Utility Tests
 * 
 * Tests the retry fetch utility with exponential backoff,
 * error handling, and timeout functionality.
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { fetchWithBackoff } from './backoffFetch'

// Mock global fetch
const mockFetch = vi.fn()
global.fetch = mockFetch

// Mock setTimeout/clearTimeout for timing control
vi.mock('timers')

describe('fetchWithBackoff', () => {
    beforeEach(() => {
        vi.clearAllMocks()
        vi.clearAllTimers()
        vi.useFakeTimers()
    })

    afterEach(() => {
        vi.useRealTimers()
    })

    it('returns successful response on first try', async () => {
        const mockResponse = new Response('{"success": true}', {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
        })

        mockFetch.mockResolvedValueOnce(mockResponse)

        const result = await fetchWithBackoff('https://api.example.com/test')

        expect(mockFetch).toHaveBeenCalledTimes(1)
        expect(mockFetch).toHaveBeenCalledWith(
            'https://api.example.com/test',
            expect.objectContaining({ signal: expect.any(AbortSignal) })
        )
        expect(result.ok).toBe(true)
    })

    it('passes fetch options correctly', async () => {
        const mockResponse = new Response('{"data": "test"}', { status: 200 })
        mockFetch.mockResolvedValueOnce(mockResponse)

        const options = {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ test: 'data' })
        }

        await fetchWithBackoff('https://api.example.com/post', options)

        expect(mockFetch).toHaveBeenCalledWith(
            'https://api.example.com/post',
            expect.objectContaining({
                ...options,
                signal: expect.any(AbortSignal)
            })
        )
    })

    it('retries on 5xx server errors', async () => {
        const errorResponse = new Response('Server Error', { status: 500 })
        const successResponse = new Response('{"success": true}', { status: 200 })

        mockFetch
            .mockResolvedValueOnce(errorResponse)
            .mockResolvedValueOnce(successResponse)

        const resultPromise = fetchWithBackoff('https://api.example.com/test', {}, {
            maxRetries: 2,
            baseDelayMs: 100,
            timeoutMs: 5000
        })

        // Fast-forward past the delay
        vi.advanceTimersByTime(100)
        const result = await resultPromise

        expect(mockFetch).toHaveBeenCalledTimes(2)
        expect(result.ok).toBe(true)
    })

    it('retries on network errors', async () => {
        const networkError = new Error('Network error')
        const successResponse = new Response('{"success": true}', { status: 200 })

        mockFetch
            .mockRejectedValueOnce(networkError)
            .mockResolvedValueOnce(successResponse)

        const resultPromise = fetchWithBackoff('https://api.example.com/test', {}, {
            maxRetries: 2,
            baseDelayMs: 50
        })

        vi.advanceTimersByTime(50)
        const result = await resultPromise

        expect(mockFetch).toHaveBeenCalledTimes(2)
        expect(result.ok).toBe(true)
    })

    it('does not retry on 4xx client errors', async () => {
        const clientError = new Response('Bad Request', { status: 400 })
        mockFetch.mockResolvedValueOnce(clientError)

        const result = await fetchWithBackoff('https://api.example.com/test')

        expect(mockFetch).toHaveBeenCalledTimes(1)
        expect(result.status).toBe(400)
    })

    it('uses exponential backoff delays', async () => {
        const errorResponse = new Response('Server Error', { status: 503 })

        mockFetch
            .mockResolvedValueOnce(errorResponse)
            .mockResolvedValueOnce(errorResponse)
            .mockResolvedValueOnce(errorResponse)

        const resultPromise = fetchWithBackoff('https://api.example.com/test', {}, {
            maxRetries: 3,
            baseDelayMs: 100
        })

        // First retry after 100ms
        vi.advanceTimersByTime(99)
        expect(mockFetch).toHaveBeenCalledTimes(1)

        vi.advanceTimersByTime(1)
        expect(mockFetch).toHaveBeenCalledTimes(2)

        // Second retry after 200ms (100 * 2)
        vi.advanceTimersByTime(199)
        expect(mockFetch).toHaveBeenCalledTimes(2)

        vi.advanceTimersByTime(1)
        expect(mockFetch).toHaveBeenCalledTimes(3)

        // Third retry after 400ms (100 * 4)
        vi.advanceTimersByTime(399)
        expect(mockFetch).toHaveBeenCalledTimes(3)

        vi.advanceTimersByTime(1)

        await resultPromise
        expect(mockFetch).toHaveBeenCalledTimes(4)
    })

    it('respects maximum retry limit', async () => {
        const errorResponse = new Response('Server Error', { status: 500 })
        mockFetch.mockResolvedValue(errorResponse)

        const resultPromise = fetchWithBackoff('https://api.example.com/test', {}, {
            maxRetries: 2,
            baseDelayMs: 10
        })

        // Fast-forward through all retries
        vi.advanceTimersByTime(1000)
        const result = await resultPromise

        expect(mockFetch).toHaveBeenCalledTimes(3) // Initial + 2 retries
        expect(result.status).toBe(500)
    })

    it('handles timeout correctly', async () => {
        // Mock a fetch that never resolves
        mockFetch.mockImplementation(() => new Promise(() => { }))

        const resultPromise = fetchWithBackoff('https://api.example.com/test', {}, {
            maxRetries: 1,
            baseDelayMs: 100,
            timeoutMs: 1000
        })

        // Fast-forward past timeout
        vi.advanceTimersByTime(1001)

        await expect(resultPromise).rejects.toThrow('Request timed out after 1000ms')
    })

    it('clears timeout on successful response', async () => {
        const mockResponse = new Response('{"success": true}', { status: 200 })
        mockFetch.mockResolvedValueOnce(mockResponse)

        const clearTimeoutSpy = vi.spyOn(global, 'clearTimeout')

        await fetchWithBackoff('https://api.example.com/test', {}, {
            timeoutMs: 5000
        })

        expect(clearTimeoutSpy).toHaveBeenCalled()
    })

    it('adds jitter to delay calculations', async () => {
        const errorResponse = new Response('Server Error', { status: 500 })
        const successResponse = new Response('{"success": true}', { status: 200 })

        // Mock Math.random to return a predictable value for jitter
        const originalRandom = Math.random
        Math.random = vi.fn(() => 0.5) // 50% jitter

        mockFetch
            .mockResolvedValueOnce(errorResponse)
            .mockResolvedValueOnce(successResponse)

        const resultPromise = fetchWithBackoff('https://api.example.com/test', {}, {
            maxRetries: 1,
            baseDelayMs: 100
        })

        // Base delay (100) + 50% jitter = 150ms
        vi.advanceTimersByTime(149)
        expect(mockFetch).toHaveBeenCalledTimes(1)

        vi.advanceTimersByTime(1)
        await resultPromise
        expect(mockFetch).toHaveBeenCalledTimes(2)

        Math.random = originalRandom
    })

    it('handles AbortSignal correctly', async () => {
        const controller = new AbortController()
        const mockResponse = new Response('{"success": true}', { status: 200 })

        mockFetch.mockResolvedValueOnce(mockResponse)

        const options = { signal: controller.signal }

        await fetchWithBackoff('https://api.example.com/test', options)

        expect(mockFetch).toHaveBeenCalledWith('https://api.example.com/test', options)
    })

    it('uses default options when none provided', async () => {
        const mockResponse = new Response('{"success": true}', { status: 200 })
        mockFetch.mockResolvedValueOnce(mockResponse)

        await fetchWithBackoff('https://api.example.com/test')

        expect(mockFetch).toHaveBeenCalledWith('https://api.example.com/test', undefined)
    })

    it('throws error after all retries exhausted', async () => {
        const networkError = new Error('Persistent network error')
        mockFetch.mockRejectedValue(networkError)

        const resultPromise = fetchWithBackoff('https://api.example.com/test', {}, {
            maxRetries: 2,
            baseDelayMs: 10
        })

        vi.advanceTimersByTime(1000)

        await expect(resultPromise).rejects.toThrow('Persistent network error')
        expect(mockFetch).toHaveBeenCalledTimes(3)
    })
})
