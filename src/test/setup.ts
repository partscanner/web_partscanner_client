import '@testing-library/jest-dom'
import { vi } from 'vitest'

// Mock i18next
vi.mock('react-i18next', () => ({
    useTranslation: () => ({
        t: (key: string, options?: any) => {
            // For interpolation like t('vehicle.info.year', {year: 2020})
            if (options && typeof options === 'object') {
                let result = key
                Object.keys(options).forEach(optKey => {
                    result = result.replace(`{{${optKey}}}`, options[optKey])
                })
                return result
            }
            return key
        },
        i18n: {
            changeLanguage: vi.fn(),
        },
    }),
    initReactI18next: {
        type: '3rdParty',
        init: vi.fn(),
    },
}))

// Mock lucide-react icons
vi.mock('lucide-react', () => ({
    ArrowRight: () => 'ArrowRight',
    ArrowLeft: () => 'ArrowLeft',
    Car: () => 'Car',
    CheckCircle: () => 'CheckCircle',
    AlertCircle: () => 'AlertCircle',
    Search: () => 'Search',
    Loader2: () => 'Loader2',
    AlertTriangle: () => 'AlertTriangle',
    RefreshCw: () => 'RefreshCw',
    Zap: () => 'Zap',
    Grid3X3: () => 'Grid3X3',
    SortAsc: () => 'SortAsc',
    SortDesc: () => 'SortDesc',
    SearchIcon: () => 'SearchIcon',
    Shield: () => 'Shield',
    MapPin: () => 'MapPin',
    Truck: () => 'Truck',
    ExternalLink: () => 'ExternalLink',
    Star: () => 'Star',
}))

// Mock window.localStorage
Object.defineProperty(window, 'localStorage', {
    value: {
        getItem: vi.fn(() => null),
        setItem: vi.fn(() => null),
        removeItem: vi.fn(() => null),
        clear: vi.fn(() => null),
    },
    writable: true,
})

// Mock window.sessionStorage  
Object.defineProperty(window, 'sessionStorage', {
    value: {
        getItem: vi.fn(() => null),
        setItem: vi.fn(() => null),
        removeItem: vi.fn(() => null),
        clear: vi.fn(() => null),
    },
    writable: true,
})

// Global fetch mock
global.fetch = vi.fn()

// Reset all mocks before each test
beforeEach(() => {
    vi.clearAllMocks()
})
