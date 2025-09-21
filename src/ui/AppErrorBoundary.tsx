import React, { Component, ErrorInfo, ReactNode } from 'react'
import { AlertTriangle, RefreshCw, ArrowLeft } from 'lucide-react'

interface Props {
    children: ReactNode
    fallbackTitle?: string
    fallbackMessage?: string
    onRetry?: () => void
    onGoBack?: () => void
    enableLogging?: boolean
}

interface State {
    hasError: boolean
    error: Error | null
    errorInfo: ErrorInfo | null
}

class AppErrorBoundary extends Component<Props, State> {
    private retryTimeoutId: NodeJS.Timeout | null = null

    constructor(props: Props) {
        super(props)
        this.state = {
            hasError: false,
            error: null,
            errorInfo: null
        }
    }

    static getDerivedStateFromError(error: Error): State {
        // Update state so the next render will show the fallback UI
        return {
            hasError: true,
            error,
            errorInfo: null
        }
    }

    componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        // Update state with error info
        this.setState({
            error,
            errorInfo
        })

        // Log error if enabled (dev environment)
        if (this.props.enableLogging && process.env.NODE_ENV === 'development') {
            console.error('Error Boundary caught an error:', error)
            console.error('Error Info:', errorInfo)
            console.error('Component Stack:', errorInfo.componentStack)
        }

        // In production, you might want to send this to an error reporting service
        if (process.env.NODE_ENV === 'production') {
            // Example: Send to error reporting service
            // errorReportingService.captureException(error, { extra: errorInfo })
        }
    }

    handleRetry = () => {
        // Clear any existing timeout
        if (this.retryTimeoutId) {
            clearTimeout(this.retryTimeoutId)
        }

        // Reset error boundary state
        this.setState({
            hasError: false,
            error: null,
            errorInfo: null
        })

        // Call optional retry callback
        if (this.props.onRetry) {
            this.retryTimeoutId = setTimeout(() => {
                this.props.onRetry!()
            }, 100)
        }
    }

    handleGoBack = () => {
        if (this.props.onGoBack) {
            this.props.onGoBack()
        } else {
            // Default behavior: try to go back in history
            if (window.history.length > 1) {
                window.history.back()
            } else {
                // If no history, reload the page
                window.location.reload()
            }
        }
    }

    componentWillUnmount() {
        if (this.retryTimeoutId) {
            clearTimeout(this.retryTimeoutId)
        }
    }

    render() {
        if (this.state.hasError) {
            const title = this.props.fallbackTitle || 'common.error.boundary.title'
            const message = this.props.fallbackMessage || 'common.error.boundary.message'

            return (
                <div
                    className="min-h-screen flex items-center justify-center bg-gray-50 px-4"
                    role="alert"
                    aria-live="assertive"
                >
                    <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center">
                        {/* Error Icon */}
                        <div className="flex justify-center mb-6">
                            <div
                                className="p-4 bg-red-100 rounded-full"
                                aria-hidden="true"
                            >
                                <AlertTriangle className="w-8 h-8 text-red-600" />
                            </div>
                        </div>

                        {/* Error Content */}
                        <h1 className="text-2xl font-bold text-gray-800 mb-4">
                            {title}
                        </h1>
                        <p className="text-lg text-gray-600 mb-8 leading-relaxed">
                            {message}
                        </p>

                        {/* Error Details (Development Only) */}
                        {process.env.NODE_ENV === 'development' && this.state.error && (
                            <details className="mb-6 text-left">
                                <summary className="cursor-pointer text-sm text-gray-500 mb-2">
                                    Technical Details (Dev Only)
                                </summary>
                                <div className="bg-gray-100 p-3 rounded text-xs text-gray-700 overflow-auto max-h-32">
                                    <strong>Error:</strong> {this.state.error.message}
                                    <br />
                                    <strong>Stack:</strong> {this.state.error.stack}
                                </div>
                            </details>
                        )}

                        {/* Action Buttons */}
                        <div className="flex flex-col sm:flex-row gap-3 justify-center">
                            <button
                                onClick={this.handleRetry}
                                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-semibold flex items-center justify-center transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                                aria-label="Retry the operation"
                            >
                                <RefreshCw className="w-4 h-4 mr-2" aria-hidden="true" />
                                common.error.retry
                            </button>

                            <button
                                onClick={this.handleGoBack}
                                className="bg-gray-600 hover:bg-gray-700 text-white px-6 py-3 rounded-xl font-semibold flex items-center justify-center transition-colors focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
                                aria-label="Go back to previous page"
                            >
                                <ArrowLeft className="w-4 h-4 mr-2" aria-hidden="true" />
                                common.error.goBack
                            </button>
                        </div>

                        {/* Additional Help Text */}
                        <p className="text-sm text-gray-500 mt-6">
                            common.error.boundary.help
                        </p>
                    </div>
                </div>
            )
        }

        return this.props.children
    }
}

export default AppErrorBoundary
