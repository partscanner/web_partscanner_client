/**
 * Environment Configuration
 * 
 * Centralized environment variable handling with validation and type safety.
 * All runtime config should be accessed through this module.
 */

interface EnvironmentConfig {
    // Backend Configuration
    API_BASE_URL: string
    BACKEND_BASE: string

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

    // Required environment variables
    const requiredInProduction = ['VITE_BACKEND_BASE']

    // Get environment values with fallbacks
    const backendBase = import.meta.env.VITE_BACKEND_BASE || 'http://localhost:3001'
    const localeDefault = import.meta.env.VITE_LOCALE_DEFAULT || 'he'
    const featuresRaw = import.meta.env.VITE_FEATURES || ''

    // Validate required vars in production
    if (isProd) {
        const missingVars: string[] = []

        if (!import.meta.env.VITE_BACKEND_BASE) {
            missingVars.push('VITE_BACKEND_BASE')
        }

        if (missingVars.length > 0) {
            throw new Error(
                `Missing required environment variables in production: ${missingVars.join(', ')}.\n` +
                'Please check your .env configuration and ensure all required variables are set.'
            )
        }
    }

    // Parse feature flags
    const features = featuresRaw
        .split(',')
        .map(f => f.trim())
        .filter(Boolean)

    return {
        API_BASE_URL: backendBase + '/api',
        BACKEND_BASE: backendBase,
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
 * Validate environment on module load in production
 */
if (env.PROD) {
    console.info('🔧 Environment configuration loaded for production')
} else {
    console.info('🔧 Environment configuration loaded for development', {
        backendBase: env.BACKEND_BASE,
        locale: env.LOCALE_DEFAULT,
        features: env.FEATURES
    })
}
