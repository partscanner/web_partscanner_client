import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'
import VehicleInputField from './VehicleInputField'
import { VehicleValidation } from '../context/searchTypes'

describe('VehicleInputField Component', () => {
    const mockOnChange = vi.fn()
    const mockOnSubmit = vi.fn()

    const defaultProps = {
        value: '',
        placeholder: 'Enter vehicle number',
        validation: null,
        onChange: mockOnChange,
        onSubmit: mockOnSubmit
    }

    beforeEach(() => {
        vi.clearAllMocks()
    })

    it('renders with basic props', () => {
        render(<VehicleInputField {...defaultProps} />)

        const input = screen.getByPlaceholderText('Enter vehicle number')
        expect(input).toBeInTheDocument()
        expect(input).toHaveValue('')

        // Check for Car icon
        expect(screen.getByText('Car')).toBeInTheDocument()
    })

    it('displays the correct value', () => {
        render(<VehicleInputField {...defaultProps} value="12345678" />)

        const input = screen.getByDisplayValue('12345678')
        expect(input).toBeInTheDocument()
    })

    it('calls onChange when input value changes', async () => {
        const user = userEvent.setup()
        render(<VehicleInputField {...defaultProps} />)

        const input = screen.getByPlaceholderText('Enter vehicle number')

        // Test by changing the input directly to see the onChange behavior
        await user.clear(input)
        await user.type(input, 'abc')

        // onChange should be called for each character typed
        expect(mockOnChange).toHaveBeenCalled()

        // Test with direct value change
        mockOnChange.mockClear()
        await user.clear(input)
        await user.type(input, '1')
        expect(mockOnChange).toHaveBeenCalledWith('1')
    })

    it('calls onSubmit when Enter key is pressed', async () => {
        const user = userEvent.setup()
        render(<VehicleInputField {...defaultProps} />)

        const input = screen.getByPlaceholderText('Enter vehicle number')
        await user.type(input, '{enter}')

        expect(mockOnSubmit).toHaveBeenCalledOnce()
    })

    it('displays validation message when validation is provided', () => {
        const validation: VehicleValidation = {
            isValid: true,
            message: 'Valid vehicle number'
        }

        render(<VehicleInputField {...defaultProps} validation={validation} />)

        expect(screen.getByText('Valid vehicle number')).toBeInTheDocument()
        expect(screen.getByText('CheckCircle')).toBeInTheDocument()
    })

    it('displays error validation correctly', () => {
        const validation: VehicleValidation = {
            isValid: false,
            message: 'Invalid vehicle number'
        }

        render(<VehicleInputField {...defaultProps} validation={validation} />)

        expect(screen.getByText('Invalid vehicle number')).toBeInTheDocument()
        expect(screen.getByText('AlertCircle')).toBeInTheDocument()

        // Check error styling
        const message = screen.getByText('Invalid vehicle number')
        expect(message).toHaveClass('text-red-600')
    })

    it('displays success validation correctly', () => {
        const validation: VehicleValidation = {
            isValid: true,
            message: 'Valid vehicle number'
        }

        render(<VehicleInputField {...defaultProps} validation={validation} />)

        expect(screen.getByText('Valid vehicle number')).toBeInTheDocument()
        expect(screen.getByText('CheckCircle')).toBeInTheDocument()

        // Check success styling
        const message = screen.getByText('Valid vehicle number')
        expect(message).toHaveClass('text-green-600')
    })

    it('applies correct border classes based on validation state', () => {
        const { rerender } = render(<VehicleInputField {...defaultProps} />)

        // Default state
        let input = screen.getByPlaceholderText('Enter vehicle number')
        expect(input).toHaveClass('border-gray-200', 'focus:border-blue-500')

        // Valid state
        rerender(<VehicleInputField
            {...defaultProps}
            validation={{ isValid: true, message: 'Valid' }}
        />)
        input = screen.getByPlaceholderText('Enter vehicle number')
        expect(input).toHaveClass('border-green-300', 'focus:border-green-500')

        // Invalid state
        rerender(<VehicleInputField
            {...defaultProps}
            validation={{ isValid: false, message: 'Invalid' }}
        />)
        input = screen.getByPlaceholderText('Enter vehicle number')
        expect(input).toHaveClass('border-red-300', 'focus:border-red-500')
    })

    it('has correct input attributes and styling', () => {
        render(<VehicleInputField {...defaultProps} />)

        const input = screen.getByPlaceholderText('Enter vehicle number')
        expect(input).toHaveAttribute('type', 'text')
        expect(input).toHaveClass(
            'w-full',
            'px-6',
            'py-4',
            'text-lg',
            'border-2',
            'rounded-xl',
            'focus:ring-2',
            'focus:ring-blue-200',
            'outline-none',
            'transition-all'
        )
    })

    it('does not display validation elements when validation is null', () => {
        render(<VehicleInputField {...defaultProps} validation={null} />)

        expect(screen.queryByText('CheckCircle')).not.toBeInTheDocument()
        expect(screen.queryByText('AlertCircle')).not.toBeInTheDocument()
    })
})
