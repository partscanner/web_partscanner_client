/**
 * Debouncing and Single-Flight Utilities
 * 
 * Provides debouncing for user interactions and single-flight protection
 * to prevent multiple concurrent operations.
 */

interface DebounceOptions {
    delay: number;
    immediate?: boolean;
}

/**
 * Creates a debounced version of the provided function
 */
export function debounce<T extends (...args: any[]) => any>(
    fn: T,
    delay: number,
    immediate: boolean = false
): T {
    let timeoutId: NodeJS.Timeout | null = null;
    let lastCall = 0;

    const debouncedFn = ((...args: Parameters<T>) => {
        const now = Date.now();

        const callNow = immediate && !timeoutId;

        if (timeoutId) {
            clearTimeout(timeoutId);
        }

        if (callNow) {
            lastCall = now;
            return fn.apply(null, args);
        }

        timeoutId = setTimeout(() => {
            timeoutId = null;
            if (!immediate) {
                lastCall = Date.now();
                fn.apply(null, args);
            }
        }, delay);

    }) as T;

    // Add cancel method
    (debouncedFn as any).cancel = () => {
        if (timeoutId) {
            clearTimeout(timeoutId);
            timeoutId = null;
        }
    };

    return debouncedFn;
}

/**
 * Single-flight protection class
 * Prevents multiple concurrent executions of the same operation
 */
export class SingleFlight<T = any> {
    private inFlight = new Map<string, Promise<T>>();

    /**
     * Execute function with single-flight protection
     * @param key Unique identifier for the operation
     * @param fn Function to execute
     * @returns Promise that resolves with the function result
     */
    async execute(key: string, fn: () => Promise<T>): Promise<T> {
        // Check if this operation is already in flight
        if (this.inFlight.has(key)) {
            return this.inFlight.get(key)!;
        }

        // Create new promise and store it
        const promise = fn();
        this.inFlight.set(key, promise);

        try {
            const result = await promise;
            return result;
        } finally {
            // Clean up when done
            this.inFlight.delete(key);
        }
    }

    /**
     * Check if an operation is currently in flight
     */
    isInFlight(key: string): boolean {
        return this.inFlight.has(key);
    }

    /**
     * Cancel all in-flight operations
     */
    cancelAll(): void {
        this.inFlight.clear();
    }

    /**
     * Get count of in-flight operations
     */
    getInFlightCount(): number {
        return this.inFlight.size;
    }
}

/**
 * React hook for debounced values
 */
import { useState, useEffect } from 'react';

export function useDebounce<T>(value: T, delay: number): T {
    const [debouncedValue, setDebouncedValue] = useState<T>(value);

    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedValue(value);
        }, delay);

        return () => {
            clearTimeout(handler);
        };
    }, [value, delay]);

    return debouncedValue;
}

/**
 * React hook for debounced callbacks
 */
import { useCallback, useRef } from 'react';

export function useDebouncedCallback<T extends (...args: any[]) => any>(
    callback: T,
    delay: number,
    deps: React.DependencyList = []
): T {
    const timeoutRef = useRef<NodeJS.Timeout | null>(null);

    const debouncedCallback = useCallback(
        (...args: Parameters<T>) => {
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }

            timeoutRef.current = setTimeout(() => {
                callback(...args);
            }, delay);
        },
        [callback, delay, ...deps]
    ) as T;

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }
        };
    }, []);

    return debouncedCallback;
}

/**
 * Creates a throttled version of the provided function
 * Different from debounce - executes at most once per interval
 */
export function throttle<T extends (...args: any[]) => any>(
    fn: T,
    limit: number
): T {
    let inThrottle: boolean;

    return ((...args: Parameters<T>) => {
        if (!inThrottle) {
            fn.apply(null, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    }) as T;
}
