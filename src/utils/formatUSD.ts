/**
 * Format a number as USD currency
 */
export const formatUSD = (value: number): string =>
    new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(value);
