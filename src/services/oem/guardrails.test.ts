/**
 * OEM Service Guardrails Tests
 * 
 * Tests for dev-mode guardrails that detect suspicious vehicle context
 * without mutating the data (architecture rule compliance).
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { findOEMWithRetry } from './service'

// Mock fetch globally
const mockFetch = vi.fn()
global.fetch = mockFetch

// Mock environment
const originalNodeEnv = process.env.NODE_ENV

describe('OEM Service Guardrails', () => {
  let consoleWarnSpy: any

  beforeEach(() => {
    vi.clearAllMocks()
    consoleWarnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
    
    // Mock successful OEM API response
    mockFetch.mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({
        partNumber: 'TEST-123',
        cleanSearch: 'test clean search',
        translated: 'test translation',
        confidence: 0.85
      }),
    })
  })

  afterEach(() => {
    consoleWarnSpy?.mockRestore()
    process.env.NODE_ENV = originalNodeEnv
  })

  describe('Normal Vehicle Data', () => {
    it('should use exact VehicleDTO values in OEM payload without mutation', async () => {
      process.env.NODE_ENV = 'development'
      
      const vehicleData = {
        manufacturer: 'KIA',
        model: 'SPORTAGE',
        year: '2017',
        vin: 'KNAFX4A61F5123456',
        engine: '2.0L GDI'
      }

      await findOEMWithRetry(vehicleData, 'brake pads')

      // Verify API was called with exact values (no mutation)
      expect(mockFetch).toHaveBeenCalledWith('/api/oem/extract', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'SPORTAGE',  // ✅ Exact value
          subModel: undefined,
          year: '2017',
          manufacturer: 'KIA', // ✅ Exact value
          userQuery: 'brake pads',
          vin: 'KNAFX4A61F5123456',
          engine: '2.0L GDI'
        }),
      })

      // Should not trigger warnings for normal data
      expect(consoleWarnSpy).not.toHaveBeenCalled()
    })

    it('should log normalized vehicle context in dev mode', async () => {
      process.env.NODE_ENV = 'development'
      const consoleLogSpy = vi.spyOn(console, 'log').mockImplementation(() => {})

      const vehicleData = {
        manufacturer: 'TOYOTA',
        model: 'COROLLA', 
        year: '2020',
        vin: 'JTDBU4EE8B9123456',
        engine: '1.8L'
      }

      await findOEMWithRetry(vehicleData, 'oil filter')

      // Should log normalized vehicle context
      expect(consoleLogSpy).toHaveBeenCalledWith(
        '🔧 [OEM DEV] Normalized vehicle context:',
        {
          manufacturer: 'TOYOTA',
          model: 'COROLLA',
          year: '2020', 
          hasVin: true,
          hasEngine: true,
          vinMasked: 'JTDB****'
        }
      )

      consoleLogSpy.mockRestore()
    })
  })

  describe('Suspicious Vehicle Context Detection', () => {
    it('should warn when manufacturer === model (suspicious mapping)', async () => {
      process.env.NODE_ENV = 'development'
      
      const suspiciousVehicleData = {
        manufacturer: 'SPORTAGE', // ❌ Same as model
        model: 'SPORTAGE',         // ❌ Same as manufacturer  
        year: '2019',
        vin: 'KNAFX4A61F5123456',
        engine: '2.4L'
      }

      await findOEMWithRetry(suspiciousVehicleData, 'air filter')

      // ✅ Should trigger warning
      expect(consoleWarnSpy).toHaveBeenCalledWith(
        '[OEM] Suspicious vehicle context: manufacturer===model',
        {
          manufacturer: 'SPORTAGE',
          model: 'SPORTAGE',
          note: 'Backend may need to fix data mapping'
        }
      )

      // ✅ But should NOT mutate the data - still send what backend gave
      expect(mockFetch).toHaveBeenCalledWith('/api/oem/extract', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'SPORTAGE',        // ✅ Original value preserved
          subModel: undefined,
          year: '2019',
          manufacturer: 'SPORTAGE', // ✅ Original value preserved
          userQuery: 'air filter',
          vin: 'KNAFX4A61F5123456',
          engine: '2.4L'
        }),
      })
    })

    it('should warn when manufacturer is missing but model exists', async () => {
      process.env.NODE_ENV = 'development'
      
      const missingManufacturerData = {
        manufacturer: undefined,
        model: 'ELANTRA',
        year: '2021',
        vin: 'KMHL14JA8LA345678',
        engine: '2.0L'
      }

      await findOEMWithRetry(missingManufacturerData, 'brake pads')

      // ✅ Should trigger warning  
      expect(consoleWarnSpy).toHaveBeenCalledWith(
        '[OEM] Suspicious vehicle context: manufacturer is missing',
        {
          manufacturer: 'undefined',
          model: 'ELANTRA',
          note: 'Backend may need to fix data mapping'
        }
      )

      // ✅ But should NOT mutate the data
      expect(mockFetch).toHaveBeenCalledWith('/api/oem/extract', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'ELANTRA',
          subModel: undefined,
          year: '2021',
          manufacturer: undefined, // ✅ Original undefined preserved
          userQuery: 'brake pads',
          vin: 'KMHL14JA8LA345678',
          engine: '2.0L'
        }),
      })
    })

    it('should handle null/empty manufacturer gracefully', async () => {
      process.env.NODE_ENV = 'development'
      
      const emptyManufacturerData = {
        manufacturer: '',  // Empty string
        model: 'CIVIC',
        year: '2020',
        vin: '19XFC1F34KE234567',
        engine: '1.5L'
      }

      await findOEMWithRetry(emptyManufacturerData, 'spark plugs')

      // Should warn about missing manufacturer (empty string is falsy)
      expect(consoleWarnSpy).toHaveBeenCalledWith(
        '[OEM] Suspicious vehicle context: manufacturer is missing',
        expect.objectContaining({
          manufacturer: 'undefined',
          model: 'CIVIC'
        })
      )
    })
  })

  describe('Production Mode Behavior', () => {
    it('should NOT trigger warnings in production mode', async () => {
      process.env.NODE_ENV = 'production'
      
      const suspiciousVehicleData = {
        manufacturer: 'SPORTAGE', // Same as model
        model: 'SPORTAGE',         // Same as manufacturer
        year: '2019',
        vin: 'KNAFX4A61F5123456',
        engine: '2.4L'
      }

      await findOEMWithRetry(suspiciousVehicleData, 'transmission oil')

      // ✅ Should NOT trigger warning in production
      expect(consoleWarnSpy).not.toHaveBeenCalled()

      // ✅ Should still send data correctly
      expect(mockFetch).toHaveBeenCalledWith('/api/oem/extract', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'SPORTAGE',
          subModel: undefined, 
          year: '2019',
          manufacturer: 'SPORTAGE',
          userQuery: 'transmission oil',
          vin: 'KNAFX4A61F5123456',
          engine: '2.4L'
        }),
      })
    })

    it('should NOT log dev diagnostics in production mode', async () => {
      process.env.NODE_ENV = 'production'
      const consoleLogSpy = vi.spyOn(console, 'log').mockImplementation(() => {})

      const vehicleData = {
        manufacturer: 'HONDA',
        model: 'ACCORD',
        year: '2018',
        vin: '19XFC2F87GE123456', 
        engine: '2.0L'
      }

      await findOEMWithRetry(vehicleData, 'battery')

      // Should not log dev diagnostics in production
      const devLogs = consoleLogSpy.mock.calls.filter(call => 
        call[0] && call[0].includes('[OEM DEV]')
      )
      expect(devLogs).toHaveLength(0)

      consoleLogSpy.mockRestore()
    })
  })

  describe('Architecture Rule Compliance', () => {
    it('should never mutate input vehicle data regardless of warnings', async () => {
      process.env.NODE_ENV = 'development'
      
      const originalVehicleData = {
        manufacturer: 'DUPLICATE',
        model: 'DUPLICATE',     // Suspicious: manufacturer === model
        year: '2022',
        vin: 'TEST12345678901',
        engine: '3.0L V6'
      }

      // Keep reference to original for comparison
      const originalDataCopy = { ...originalVehicleData }

      await findOEMWithRetry(originalVehicleData, 'coolant')

      // ✅ Original data should be completely unchanged
      expect(originalVehicleData).toEqual(originalDataCopy)

      // ✅ Warning should be triggered
      expect(consoleWarnSpy).toHaveBeenCalledWith(
        '[OEM] Suspicious vehicle context: manufacturer===model',
        expect.any(Object)
      )

      // ✅ API call should use original values (no frontend mapping)
      expect(mockFetch).toHaveBeenCalledWith('/api/oem/extract', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'DUPLICATE',        // ✅ Exact original value
          subModel: undefined,
          year: '2022',
          manufacturer: 'DUPLICATE', // ✅ Exact original value  
          userQuery: 'coolant',
          vin: 'TEST12345678901',
          engine: '3.0L V6'
        }),
      })
    })
  })
})

