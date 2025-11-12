/**
 * Environment Configuration
 * 
 * Centralized environment variable handling for production and development.
 */

// Single source of truth for environment configuration
export const ENV = {
    apiBase: import.meta.env.VITE_API_URL || 'http://localhost:3001',
    nodeEnv: import.meta.env.MODE || 'development',
    locale: import.meta.env.VITE_LOCALE_DEFAULT || 'he',
    features: (import.meta.env.VITE_FEATURES || '').split(',').map((f: string) => f.trim()).filter(Boolean),
    whatsapp: {
        phoneNumber: import.meta.env.VITE_WHATSAPP_PHONE || '972503347678',
        avatarUrl: import.meta.env.VITE_WHATSAPP_AVATAR || '/assets/brand/partworld/mark.png',
    }
}

// Derived values for backward compatibility
export const env = {
    BACKEND_BASE: ENV.apiBase.replace(/\/+$/, ''), // Remove trailing slashes
    API_BASE_URL: `${ENV.apiBase.replace(/\/+$/, '')}/api`,
    LOCALE_DEFAULT: ENV.locale,
    NODE_ENV: ENV.nodeEnv as 'development' | 'production' | 'test',
    DEV: ENV.nodeEnv === 'development',
    PROD: ENV.nodeEnv === 'production',
    FEATURES: ENV.features
}

// Log configuration once at startup (no spam)
console.debug('🔧 Environment configuration loaded', ENV)

// Export legacy functions for compatibility
export const getEnv = () => env
export const hasFeature = (feature: string): boolean => {
    return ENV.features.includes(feature)
}

// WhatsApp phone validation (E.164 format: 10-15 digits)
export const validateWhatsAppPhone = (phone: string): boolean => {
    return /^\d{10,15}$/.test(phone)
}
