/**
 * Feature Flags Configuration
 * 
 * Centralized feature flag management with build-time and runtime toggles.
 * All feature flags should be defined here with proper defaults and documentation.
 */

import { env } from './env'

interface FeatureFlags {
    // Development & Testing Features
    FF_A11Y_AUDIT: boolean        // Enable accessibility audit tools (dev-only)
    FF_PERF_MONITORING: boolean   // Enable performance monitoring hooks
    FF_MOCK_MARKETPLACES: boolean // Use mock data for marketplace APIs
    FF_DEBUG_SEARCH: boolean      // Enable detailed search logging
    FF_OEM_ENABLED: boolean       // Enable OEM/VIN logic (disabled by default)

    // Future flags can be added here
}

/**
 * Default feature flag values based on environment
 */
function getDefaultFlags(): FeatureFlags {
    return {
        // A11y audit should only run in development
        FF_A11Y_AUDIT: env.DEV && false, // Explicitly disabled by default, can be enabled via env

        // Performance monitoring enabled in dev, disabled in production
        FF_PERF_MONITORING: env.DEV,

        // Mock marketplaces disabled by default
        FF_MOCK_MARKETPLACES: false,

        // Search debugging enabled in development
        FF_DEBUG_SEARCH: env.DEV,
        
        // OEM/VIN logic disabled by default (use cleanSearch instead)
        FF_OEM_ENABLED: false,
    }
}

/**
 * Parse feature flags from environment and merge with defaults
 */
function parseFeatureFlags(): FeatureFlags {
    const defaults = getDefaultFlags()
    const overrides: Partial<FeatureFlags> = {}

    // Parse individual flag overrides from environment
    if (env.FEATURES.includes('a11y-audit')) {
        overrides.FF_A11Y_AUDIT = true
    }
    if (env.FEATURES.includes('no-perf-monitoring')) {
        overrides.FF_PERF_MONITORING = false
    }
    if (env.FEATURES.includes('mock-marketplaces')) {
        overrides.FF_MOCK_MARKETPLACES = true
    }
    if (env.FEATURES.includes('debug-search')) {
        overrides.FF_DEBUG_SEARCH = true
    }
    if (env.FEATURES.includes('no-debug-search')) {
        overrides.FF_DEBUG_SEARCH = false
    }
    if (env.FEATURES.includes('oem-enabled')) {
        overrides.FF_OEM_ENABLED = true
    }
    if (env.FEATURES.includes('no-oem')) {
        overrides.FF_OEM_ENABLED = false
    }

    return { ...defaults, ...overrides }
}

// Create and export feature flags
export const flags = parseFeatureFlags()

/**
 * Type-safe feature flag getters
 * These functions should be used by hooks and services, never directly by components
 */
export const getFlags = () => flags

/**
 * Individual flag getters for better tree-shaking and explicit dependencies
 */
export const isA11yAuditEnabled = (): boolean => flags.FF_A11Y_AUDIT
export const isPerfMonitoringEnabled = (): boolean => flags.FF_PERF_MONITORING
export const isMockMarketplacesEnabled = (): boolean => flags.FF_MOCK_MARKETPLACES
export const isSearchDebugEnabled = (): boolean => flags.FF_DEBUG_SEARCH
export const isOEMEnabled = (): boolean => flags.FF_OEM_ENABLED

/**
 * Development helper to log active flags
 */
if (env.DEV) {
    const activeFlags = Object.entries(flags)
        .filter(([_, enabled]) => enabled)
        .map(([flag]) => flag)

    if (activeFlags.length > 0) {
        console.info('🚩 Active feature flags:', activeFlags)
    }
}

/**
 * Type guard for runtime flag checking
 */
export const isFeatureFlagEnabled = (flag: keyof FeatureFlags): boolean => {
    return flags[flag]
}
