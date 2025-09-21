/**
 * Vehicle i18n Compliance Tests
 * 
 * Tests that all vehicle-related strings use i18n translation keys
 * and that translations work correctly in Hebrew and English.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'

// Import the actual i18n files to test their structure
import heTranslations from '../../i18n/locales/he.json'
import enTranslations from '../../i18n/locales/en.json'

describe('Vehicle i18n Compliance', () => {
    describe('Translation Key Structure', () => {
        it('has all required Hebrew vehicle input keys', () => {
            expect(heTranslations.vehicle.input.title).toBe('מה מספר הרכב שלך?')
            expect(heTranslations.vehicle.input.subtitle).toBe('הכנס את מספר הרכב כדי לקבל חלקים מותאמים במיוחד עבורו')
            expect(heTranslations.vehicle.input.governmentNotice).toBe('מחובר למאגר הרכבים הממשלתי של ישראל')
            expect(heTranslations.vehicle.input.placeholder).toBe('הכנס מספר רכב (למשל: 123-45-678)')
            expect(heTranslations.vehicle.input.searching).toBe('מחפש פרטי רכב...')
            expect(heTranslations.vehicle.input.continueButton).toBe('המשך לבחירת חלק')
            expect(heTranslations.vehicle.input.validNumber).toBe('מספר רכב תקין ✓')
            expect(heTranslations.vehicle.input.invalidNumber).toBe('מספר רכב לא תקין (צריך להיות 7-8 ספרות)')
        })

        it('has all required Hebrew vehicle error keys', () => {
            expect(heTranslations.vehicle.error.notFound).toBe('לא נמצא רכב עבור מספר הרישוי שהוזן. אנא בדוק את המספר ונסה שוב.')
            expect(heTranslations.vehicle.error.server).toBe('שגיאת שרת פנימית. אנא נסה שוב מאוחר יותר.')
            expect(heTranslations.vehicle.error.validation).toBe('מספר רכב לא תקין. הכנס מספר בן 7-8 ספרות.')
            expect(heTranslations.vehicle.error.network).toBe('שגיאת רשת. אנא בדוק את החיבור לאינטרנט ונסה שוב.')
        })

        it('has all required Hebrew vehicle info keys', () => {
            expect(heTranslations.vehicle.info.licenseNumber).toBe('מספר רכב')
            expect(heTranslations.vehicle.info.manufacturer).toBe('יצרן')
            expect(heTranslations.vehicle.info.model).toBe('דגם')
            expect(heTranslations.vehicle.info.subModel).toBe('תת דגם')
            expect(heTranslations.vehicle.info.year).toBe('שנת ייצור')
            expect(heTranslations.vehicle.info.chassisNumber).toBe('מספר שלדה')
        })

        it('has all required English vehicle input keys', () => {
            expect(enTranslations.vehicle.input.title).toBe("What's your vehicle number?")
            expect(enTranslations.vehicle.input.subtitle).toBe('Enter your vehicle number to get parts specifically tailored for it')
            expect(enTranslations.vehicle.input.governmentNotice).toBe("Connected to Israel's government vehicle registry")
            expect(enTranslations.vehicle.input.placeholder).toBe('Enter vehicle number (e.g.: 123-45-678)')
            expect(enTranslations.vehicle.input.searching).toBe('Searching vehicle details...')
            expect(enTranslations.vehicle.input.continueButton).toBe('Continue to part selection')
            expect(enTranslations.vehicle.input.validNumber).toBe('Valid vehicle number ✓')
            expect(enTranslations.vehicle.input.invalidNumber).toBe('Invalid vehicle number (should be 7-8 digits)')
        })

        it('has all required English vehicle error keys', () => {
            expect(enTranslations.vehicle.error.notFound).toBe('Vehicle not found for the entered license number. Please check the number and try again.')
            expect(enTranslations.vehicle.error.server).toBe('Internal server error. Please try again later.')
            expect(enTranslations.vehicle.error.validation).toBe('Invalid vehicle number. Enter a 7-8 digit number.')
            expect(enTranslations.vehicle.error.network).toBe('Network error. Please check your internet connection and try again.')
        })

        it('has all required English vehicle info keys', () => {
            expect(enTranslations.vehicle.info.licenseNumber).toBe('License Number')
            expect(enTranslations.vehicle.info.manufacturer).toBe('Manufacturer')
            expect(enTranslations.vehicle.info.model).toBe('Model')
            expect(enTranslations.vehicle.info.subModel).toBe('Sub Model')
            expect(enTranslations.vehicle.info.year).toBe('Year')
            expect(enTranslations.vehicle.info.chassisNumber).toBe('Chassis Number')
        })
    })

    describe('Translation Coverage', () => {
        it('has matching key structure between Hebrew and English', () => {
            const heVehicleKeys = Object.keys(heTranslations.vehicle)
            const enVehicleKeys = Object.keys(enTranslations.vehicle)

            expect(heVehicleKeys).toEqual(enVehicleKeys)

            // Check nested keys for input
            const heInputKeys = Object.keys(heTranslations.vehicle.input)
            const enInputKeys = Object.keys(enTranslations.vehicle.input)
            expect(heInputKeys).toEqual(enInputKeys)

            // Check nested keys for error
            const heErrorKeys = Object.keys(heTranslations.vehicle.error)
            const enErrorKeys = Object.keys(enTranslations.vehicle.error)
            expect(heErrorKeys).toEqual(enErrorKeys)

            // Check nested keys for info
            const heInfoKeys = Object.keys(heTranslations.vehicle.info)
            const enInfoKeys = Object.keys(enTranslations.vehicle.info)
            expect(heInfoKeys).toEqual(enInfoKeys)
        })

        it('has no missing translations (no empty strings)', () => {
            const checkTranslations = (obj: any, path: string = '') => {
                for (const [key, value] of Object.entries(obj)) {
                    const currentPath = path ? `${path}.${key}` : key

                    if (typeof value === 'string') {
                        expect(value, `Missing translation for ${currentPath}`).not.toBe('')
                        expect(value, `Missing translation for ${currentPath}`).toBeTruthy()
                    } else if (typeof value === 'object' && value !== null) {
                        checkTranslations(value, currentPath)
                    }
                }
            }

            checkTranslations(heTranslations.vehicle, 'he.vehicle')
            checkTranslations(enTranslations.vehicle, 'en.vehicle')
        })

        it('has meaningful, contextual translations (not just key names)', () => {
            // Hebrew translations should contain Hebrew characters
            expect(heTranslations.vehicle.input.title).toMatch(/[א-ת]/)
            expect(heTranslations.vehicle.error.notFound).toMatch(/[א-ת]/)

            // English translations should be proper sentences/phrases
            expect(enTranslations.vehicle.input.title).toMatch(/vehicle/i)
            expect(enTranslations.vehicle.error.notFound).toMatch(/vehicle.*not found/i)
            expect(enTranslations.vehicle.error.server).toMatch(/server.*error/i)
            expect(enTranslations.vehicle.error.network).toMatch(/network.*error/i)
        })
    })

    describe('Error Message Quality', () => {
        it('provides actionable error messages', () => {
            // Hebrew error messages should provide guidance
            expect(heTranslations.vehicle.error.notFound).toContain('בדוק את המספר')
            expect(heTranslations.vehicle.error.server).toContain('נסה שוב')
            expect(heTranslations.vehicle.error.network).toContain('בדוק את החיבור')

            // English error messages should provide guidance
            expect(enTranslations.vehicle.error.notFound).toContain('check the number')
            expect(enTranslations.vehicle.error.server).toContain('try again')
            expect(enTranslations.vehicle.error.network).toContain('check your internet connection')
        })

        it('maintains consistent tone across error messages', () => {
            // Hebrew messages should be polite and instructional
            const heErrorValues = Object.values(heTranslations.vehicle.error)
            heErrorValues.forEach(message => {
                expect(message).toContain('אנא') // "please" in Hebrew
            })

            // English messages should be helpful and professional
            const enErrorValues = Object.values(enTranslations.vehicle.error)
            enErrorValues.forEach(message => {
                expect(message).toMatch(/please|try again|check/i)
            })
        })

        it('includes appropriate visual indicators', () => {
            expect(heTranslations.vehicle.input.validNumber).toContain('✓')
            expect(enTranslations.vehicle.input.validNumber).toContain('✓')
        })
    })

    describe('Translation Function Testing', () => {
        beforeEach(() => {
            vi.clearAllMocks()
        })

        it('simulates Hebrew locale usage', () => {
            // Mock i18n for Hebrew
            const mockT = (key: string) => {
                const keys = key.split('.')
                let value: any = heTranslations

                for (const k of keys) {
                    value = value?.[k]
                }

                return value || key
            }

            // Test key lookups
            expect(mockT('vehicle.input.title')).toBe('מה מספר הרכב שלך?')
            expect(mockT('vehicle.error.notFound')).toBe('לא נמצא רכב עבור מספר הרישוי שהוזן. אנא בדוק את המספר ונסה שוב.')
            expect(mockT('vehicle.input.validNumber')).toBe('מספר רכב תקין ✓')
        })

        it('simulates English locale usage', () => {
            // Mock i18n for English
            const mockT = (key: string) => {
                const keys = key.split('.')
                let value: any = enTranslations

                for (const k of keys) {
                    value = value?.[k]
                }

                return value || key
            }

            // Test key lookups
            expect(mockT('vehicle.input.title')).toBe("What's your vehicle number?")
            expect(mockT('vehicle.error.notFound')).toBe('Vehicle not found for the entered license number. Please check the number and try again.')
            expect(mockT('vehicle.input.validNumber')).toBe('Valid vehicle number ✓')
        })

        it('handles missing keys gracefully', () => {
            const mockT = (key: string) => {
                const keys = key.split('.')
                let value: any = heTranslations

                for (const k of keys) {
                    value = value?.[k]
                }

                return value || key // Return key if translation not found
            }

            // Test fallback behavior
            expect(mockT('vehicle.nonexistent.key')).toBe('vehicle.nonexistent.key')
            expect(mockT('invalid.key')).toBe('invalid.key')
        })
    })

    describe('Business Logic Integration', () => {
        it('maps error types to correct i18n keys', () => {
            // Create a mapping function similar to what's used in useVehicle
            const getErrorMessage = (errorType: string, locale: 'he' | 'en' = 'he') => {
                const translations = locale === 'he' ? heTranslations : enTranslations

                switch (errorType) {
                    case 'VEHICLE_NOT_FOUND':
                        return translations.vehicle.error.notFound
                    case 'VALIDATION_ERROR':
                        return translations.vehicle.error.validation
                    case 'SERVER_ERROR':
                        return translations.vehicle.error.server
                    case 'NETWORK_ERROR':
                        return translations.vehicle.error.network
                    default:
                        return translations.vehicle.error.server // Fallback
                }
            }

            // Test Hebrew mappings
            expect(getErrorMessage('VEHICLE_NOT_FOUND', 'he')).toBe(heTranslations.vehicle.error.notFound)
            expect(getErrorMessage('SERVER_ERROR', 'he')).toBe(heTranslations.vehicle.error.server)
            expect(getErrorMessage('NETWORK_ERROR', 'he')).toBe(heTranslations.vehicle.error.network)
            expect(getErrorMessage('VALIDATION_ERROR', 'he')).toBe(heTranslations.vehicle.error.validation)

            // Test English mappings
            expect(getErrorMessage('VEHICLE_NOT_FOUND', 'en')).toBe(enTranslations.vehicle.error.notFound)
            expect(getErrorMessage('SERVER_ERROR', 'en')).toBe(enTranslations.vehicle.error.server)
            expect(getErrorMessage('NETWORK_ERROR', 'en')).toBe(enTranslations.vehicle.error.network)
            expect(getErrorMessage('VALIDATION_ERROR', 'en')).toBe(enTranslations.vehicle.error.validation)

            // Test fallback
            expect(getErrorMessage('UNKNOWN_ERROR', 'he')).toBe(heTranslations.vehicle.error.server)
            expect(getErrorMessage('UNKNOWN_ERROR', 'en')).toBe(enTranslations.vehicle.error.server)
        })
    })

    describe('Accessibility and UX', () => {
        it('provides clear, user-friendly validation feedback', () => {
            // Validation messages should be clear about requirements
            expect(heTranslations.vehicle.input.invalidNumber).toContain('7-8 ספרות')
            expect(enTranslations.vehicle.input.invalidNumber).toContain('7-8 digits')

            // Valid messages should be encouraging
            expect(heTranslations.vehicle.input.validNumber).toContain('תקין')
            expect(enTranslations.vehicle.input.validNumber).toContain('Valid')
        })

        it('uses appropriate loading and action text', () => {
            // Loading states should be informative
            expect(heTranslations.vehicle.input.searching).toContain('מחפש')
            expect(enTranslations.vehicle.input.searching).toContain('Searching')

            // Action buttons should be clear
            expect(heTranslations.vehicle.input.continueButton).toContain('המשך')
            expect(enTranslations.vehicle.input.continueButton).toContain('Continue')
        })

        it('maintains consistent capitalization and punctuation', () => {
            // English should use proper title case for buttons
            expect(enTranslations.vehicle.input.continueButton).toBe('Continue to part selection')

            // Error messages should end with periods
            expect(enTranslations.vehicle.error.notFound).toMatch(/\.$/)
            expect(enTranslations.vehicle.error.server).toMatch(/\.$/)

            // Hebrew punctuation should be appropriate
            expect(heTranslations.vehicle.error.notFound).toMatch(/\.$/)
        })
    })
})
