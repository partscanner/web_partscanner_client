/**
 * Environment Configuration
 * 
 * Centralized environment variable handling with validation and type safety.
 * All runtime config should be accessed through this module.
 */

interface EnvironmentConfig {
    // Backend Configuration - Single source of truth
    BACKEND_BASE: string
    API_BASE_URL: string

    // UI Configuration  
    LOCALE_DEFAULT: string

    // Build Configuration
    NODE_ENV: 'development' | 'production' | 'test'
    DEV: boolean
    PROD: boolean

    // Feature Flags (parsed from VITE_FEATURES)
    FEATURES: string[]
}

/**
 * Validates and parses environment variables
 * Throws descriptive errors if required variables are missing in production
 */
function createEnvironmentConfig(): EnvironmentConfig {
    const nodeEnv = (import.meta.env.NODE_ENV || 'development') as EnvironmentConfig['NODE_ENV']
    const isDev = nodeEnv === 'development'
    const isProd = nodeEnv === 'production'

    // Get VITE_API_URL with development fallback
    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3001'

    // Build-time guard: Fail production builds if VITE_API_URL is missing
    if (isProd && !import.meta.env.VITE_API_URL) {
        throw new Error(
            `Missing required environment variable in production: VITE_API_URL.\n` +
            'Please set VITE_API_URL to your backend URL (e.g., https://carpartssearcherback.onrender.com) in your production environment.'
        )
    }

    // Other environment values with fallbacks
    const localeDefault = import.meta.env.VITE_LOCALE_DEFAULT || 'he'
    const featuresRaw = import.meta.env.VITE_FEATURES || ''

    // Parse feature flags
    const features = featuresRaw
        .split(',')
        .map((f: string) => f.trim())
        .filter(Boolean)

    // Single source of truth for backend base URL
    const backendBase = apiUrl.replace(/\/+$/, '') // Remove trailing slashes

    return {
        BACKEND_BASE: backendBase,
        API_BASE_URL: `${backendBase}/api`,
        LOCALE_DEFAULT: localeDefault,
        NODE_ENV: nodeEnv,
        DEV: isDev,
        PROD: isProd,
        FEATURES: features
    }
}

// Create and export the configuration
export const env = createEnvironmentConfig()

/**
 * Type-safe environment variable access
 */
export const getEnv = () => env

/**
 * Check if a feature is enabled
 */
export const hasFeature = (feature: string): boolean => {
    return env.FEATURES.includes(feature)
}

/**
 * Environment logging and validation
 */
if (env.PROD) {
    console.info('🔧 Environment configuration loaded for production')
} else {
    // Quick smoke verification - log backend base in development
    console.log('[ENV] backendBase:', env.BACKEND_BASE)
    console.info('🔧 Environment configuration loaded for development', {
        backendBase: env.BACKEND_BASE,
        locale: env.LOCALE_DEFAULT,
        features: env.FEATURES
    })
}
