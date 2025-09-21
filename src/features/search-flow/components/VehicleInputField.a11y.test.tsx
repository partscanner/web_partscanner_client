import { render } from '@testing-library/react'
import { vi } from 'vitest'
import VehicleInputField from './VehicleInputField'
import { axeTest, axeTestCategory } from '../../../test/utils/axeHelpers'

describe('VehicleInputField Accessibility Tests', () => {
    const defaultProps = {
        value: '',
        placeholder: 'Enter vehicle number',
        validation: null,
        onChange: vi.fn(),
        onSubmit: vi.fn()
    }

    it('should have no accessibility violations', async () => {
        const { container } = render(<VehicleInputField {...defaultProps} />)
        await axeTest(container)
    })

    it('should pass form control accessibility checks', async () => {
        const { container } = render(<VehicleInputField {...defaultProps} />)
        await axeTestCategory(container, ['wcag2a', 'wcag2aa', 'form'])
    })

    it('should be accessible with validation error', async () => {
        const { container } = render(
            <VehicleInputField
                {...defaultProps}
                validation={{ isValid: false, message: 'Invalid vehicle number' }}
            />
        )
        await axeTest(container)
    })

    it('should be accessible with validation success', async () => {
        const { container } = render(
            <VehicleInputField
                {...defaultProps}
                validation={{ isValid: true, message: 'Valid vehicle number' }}
            />
        )
        await axeTest(container)
    })

    it('should pass keyboard navigation tests', async () => {
        const { container } = render(<VehicleInputField {...defaultProps} />)
        await axeTestCategory(container, ['keyboard'])
    })

    it('should have proper ARIA attributes for screen readers', async () => {
        const { container } = render(
            <VehicleInputField
                {...defaultProps}
                validation={{ isValid: false, message: 'Error message' }}
            />
        )

        // Should pass aria-related tests
        await axeTestCategory(container, ['aria'])
    })

    it('should meet color contrast requirements', async () => {
        const { container } = render(
            <VehicleInputField
                {...defaultProps}
                validation={{ isValid: false, message: 'Error message' }}
            />
        )

        await axeTestCategory(container, ['color'])
    })
})
