import { configureAxe, toHaveNoViolations } from 'jest-axe'
import { expect } from 'vitest'

// Extend Jest/Vitest matchers to include axe matchers
expect.extend(toHaveNoViolations)

// Configure axe for testing
const axe = configureAxe({
    rules: {
        // Customize axe rules for your application
        'color-contrast': { enabled: true },
        'heading-order': { enabled: true },
        'landmark-one-main': { enabled: false }, // Disable for components that aren't full pages
        'page-has-heading-one': { enabled: false }, // Disable for components
        'region': { enabled: false }, // Disable for isolated components
        'aria-required-attr': { enabled: true },
        'button-name': { enabled: true },
        'link-name': { enabled: true },
        'label': { enabled: true },
        'image-alt': { enabled: true }
    }
})

export default axe

/**
 * Helper function to run axe accessibility tests on a rendered component
 * @param container - The container element from render result
 * @param axeOptions - Optional axe configuration overrides
 */
export async function axeTest(
    container: Element,
    axeOptions?: any
): Promise<void> {
    const results = await axe(container, axeOptions)
    expect(results).toHaveNoViolations()
}

/**
 * Helper function to test accessibility of a component with custom rules
 */
export async function axeTestWithCustomRules(
    container: Element,
    customRules: Record<string, { enabled: boolean }>
): Promise<void> {
    const results = await axe(container, {
        rules: {
            ...axe.rules,
            ...customRules
        }
    })
    expect(results).toHaveNoViolations()
}

/**
 * Helper function to check specific accessibility categories
 */
export async function axeTestCategory(
    container: Element,
    tags: string[]
): Promise<void> {
    const results = await axe(container, {
        tags
    })
    expect(results).toHaveNoViolations()
}
