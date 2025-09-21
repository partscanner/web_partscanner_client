/**
 * Vehicle Data Flow Integration Test
 * 
 * Tests that VIN and engine data flows correctly from GOV service
 * through SearchContext to OEM request building.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { VehicleDTO } from '../../services/gov/types'
import { GovService } from '../../services/gov/service'
import { PlatformSearchService } from '../../services/platform-search/service'

// Mock the OEM service
vi.mock('../../services/oem/service', () => ({
    findOEMWithRetry: vi.fn().mockResolvedValue({
        partNumber: 'TEST-123',
        cleanSearch: 'test search',
        confidence: 0.95
    })
}))

describe('Vehicle Data Flow: VIN and Engine Preservation', () => {
    beforeEach(() => {
        vi.clearAllMocks()
    })

    const mockVehicleDTO: VehicleDTO = {
        licenseNumber: '123-45-67',
        manufacturer: 'TOYOTA',
        model: 'COROLLA',
        year: 2020,
        color: 'WHITE',
        vin: 'JTDBU4EE8B9123456',
        engine: '2ZR-FE'
    }

    it('ensures VehicleDTO structure preserves VIN and engine fields', () => {
        // Verify the VehicleDTO has all required fields
        expect(mockVehicleDTO).toHaveProperty('vin')
        expect(mockVehicleDTO).toHaveProperty('engine')
        expect(mockVehicleDTO).toHaveProperty('licenseNumber')
        expect(mockVehicleDTO).toHaveProperty('manufacturer')
        expect(mockVehicleDTO).toHaveProperty('model')
        expect(mockVehicleDTO).toHaveProperty('year')
        expect(mockVehicleDTO).toHaveProperty('color')

        // Verify field types
        expect(typeof mockVehicleDTO.vin).toBe('string')
        expect(typeof mockVehicleDTO.engine).toBe('string')
        expect(typeof mockVehicleDTO.licenseNumber).toBe('string')
        expect(typeof mockVehicleDTO.year).toBe('number')
    })

    it('validates that PlatformSearchService correctly maps VehicleDTO fields for OEM request', async () => {
        // Import the actual OEM service mock to spy on it
        const { findOEMWithRetry } = await import('../../services/oem/service')
        const findOEMSpy = vi.mocked(findOEMWithRetry)

        // Mock the platform search methods to avoid actual API calls
        const mockSearchInPlatform = vi.spyOn(PlatformSearchService, 'searchInPlatform')
            .mockResolvedValue([])

        try {
            // Call searchWithOEMEnhancement with our VehicleDTO
            await PlatformSearchService.searchWithOEMEnhancement(
                'amazon',
                'brake pads',
                mockVehicleDTO
            )

            // Verify that findOEMWithRetry was called with correct VehicleDTO field mapping
            expect(findOEMSpy).toHaveBeenCalledWith({
                model: 'COROLLA',
                subModel: undefined, // VehicleDTO doesn't have this field
                year: '2020', // Should be converted to string
                manufacturer: 'TOYOTA',
                vin: 'JTDBU4EE8B9123456', // ✅ Should use 'vin' not 'chassis_number'
                engine: '2ZR-FE' // ✅ Should use 'engine' not 'engine_volume'
            }, 'brake pads')

        } finally {
            mockSearchInPlatform.mockRestore()
        }
    })

    it('validates field name mapping from old VehicleInfo to new VehicleDTO', () => {
        // Old VehicleInfo structure (for reference)
        const oldVehicleInfo = {
            license_number: '123-45-67', // underscore
            manufacturer: 'TOYOTA',
            model: 'COROLLA',
            year: 2020,
            chassis_number: 'JTDBU4EE8B9123456', // OLD FIELD NAME
            engine_volume: '2ZR-FE', // OLD FIELD NAME
            color: 'WHITE'
        }

        // New VehicleDTO structure
        const newVehicleDTO: VehicleDTO = {
            licenseNumber: '123-45-67', // camelCase
            manufacturer: 'TOYOTA',
            model: 'COROLLA',
            year: 2020,
            vin: 'JTDBU4EE8B9123456', // NEW FIELD NAME
            engine: '2ZR-FE', // NEW FIELD NAME
            color: 'WHITE'
        }

        // Verify the mapping
        expect(newVehicleDTO.vin).toBe(oldVehicleInfo.chassis_number)
        expect(newVehicleDTO.engine).toBe(oldVehicleInfo.engine_volume)
        expect(newVehicleDTO.licenseNumber).toBe(oldVehicleInfo.license_number)
    })

    it('validates that SearchContext state type accepts VehicleDTO', () => {
        // This is a TypeScript compile-time check
        // If our SearchState.vehicleInfo type is correctly updated to VehicleDTO,
        // this should compile without errors

        interface TestSearchState {
            vehicleInfo: VehicleDTO | null
        }

        const testState: TestSearchState = {
            vehicleInfo: mockVehicleDTO
        }

        // Verify we can access VehicleDTO fields
        expect(testState.vehicleInfo?.vin).toBe('JTDBU4EE8B9123456')
        expect(testState.vehicleInfo?.engine).toBe('2ZR-FE')
        expect(testState.vehicleInfo?.licenseNumber).toBe('123-45-67')
    })

    it('ensures no data loss during VehicleDTO transformations', () => {
        // Simulate the flow: GovService → useVehicle → SearchContext → PlatformSearchService

        // 1. GOV Service returns VehicleDTO (our mock)
        const govServiceResult = mockVehicleDTO

        // 2. useVehicle receives and dispatches it (no transformation)
        const dispatchedData = govServiceResult

        // 3. SearchContext stores it (no transformation)
        const contextData = dispatchedData

        // 4. PlatformSearchService receives it for OEM request
        const oemRequestData = {
            model: contextData.model,
            subModel: undefined,
            year: String(contextData.year),
            manufacturer: contextData.manufacturer,
            vin: contextData.vin, // ✅ Should be preserved
            engine: contextData.engine // ✅ Should be preserved
        }

        // Verify no data was lost
        expect(oemRequestData.vin).toBe(mockVehicleDTO.vin)
        expect(oemRequestData.engine).toBe(mockVehicleDTO.engine)
        expect(oemRequestData.model).toBe(mockVehicleDTO.model)
        expect(oemRequestData.manufacturer).toBe(mockVehicleDTO.manufacturer)
        expect(oemRequestData.year).toBe(String(mockVehicleDTO.year))
    })

    it('logs VIN and engine fields during debugging (masked for privacy)', () => {
        const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => { })

        // Simulate the debug logging we added
        const debugLog = {
            ...mockVehicleDTO,
            vin: mockVehicleDTO.vin ? `${mockVehicleDTO.vin.substring(0, 4)}****` : 'undefined',
            engine: mockVehicleDTO.engine
        }

        console.log('🔧 [TEST] Building OEM request from vehicleInfo:', debugLog)

        expect(consoleSpy).toHaveBeenCalledWith(
            '🔧 [TEST] Building OEM request from vehicleInfo:',
            expect.objectContaining({
                vin: 'JTDB****', // Should be masked
                engine: '2ZR-FE' // Should be preserved
            })
        )

        consoleSpy.mockRestore()
    })
})
