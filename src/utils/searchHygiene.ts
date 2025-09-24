/**
 * Search Input Hygiene Utilities
 * 
 * Provides clean, ASCII search strings for marketplace APIs with proper English translation
 * and fallback handling for Hebrew inputs and OEM failures.
 */

interface VehicleInfo {
    manufacturer?: string;
    model?: string;
    year?: number;
    engine?: string;
}

/**
 * Simple Hebrew to English dictionary for common car parts
 */
const PART_DICTIONARY: Record<string, string> = {
    // Engine parts
    'מנוע': 'engine',
    'שמן': 'oil',
    'פילטר שמן': 'oil filter',
    'פילטר אוויר': 'air filter',
    'פילטר דלק': 'fuel filter',
    'נרות': 'spark plugs',
    'בוג\'י': 'spark plug',
    'רדיאטור': 'radiator',
    'תרמוסטט': 'thermostat',

    // Braking system
    'בלמים': 'brakes',
    'דיסק': 'disc',
    'רפידות': 'brake pads',
    'נוזל בלמים': 'brake fluid',
    'צילינדר בלמים': 'brake cylinder',

    // Suspension
    'בולמים': 'shock absorbers',
    'קפיצים': 'springs',
    'מתלים': 'suspension',

    // Electrical
    'מצבר': 'battery',
    'בטריה': 'battery',
    'אלטרנטור': 'alternator',
    'מתנע': 'starter',
    'פנסים': 'headlights',
    'נורות': 'bulbs',

    // Body parts  
    'מראות': 'mirrors',
    'מראה': 'mirror',
    'דלתות': 'doors',
    'חלונות': 'windows',
    'פגוש': 'bumper',
    'כנף': 'fender',

    // Tires and wheels
    'צמיגים': 'tires',
    'גלגלים': 'wheels',
    'חישוקים': 'rims',

    // Transmission
    'תיבת הילוכים': 'gearbox',
    'מצמד': 'clutch',

    // Common qualifiers
    'קדמי': 'front',
    'אחורי': 'rear',
    'ימני': 'right',
    'שמאלי': 'left',
    'חדש': 'new',
    'משומש': 'used',
    'מקורי': 'genuine',
    'OEM': 'genuine',
};

/**
 * Detects Hebrew placeholder format: "הטקסט בעברית — English translation"
 */
function isHebrewPlaceholder(text: string): boolean {
    return /[\u0590-\u05FF].*—.*[a-zA-Z]/.test(text);
}

/**
 * Extracts English part from Hebrew placeholder or returns fallback
 */
function extractEnglishFromPlaceholder(text: string): string | null {
    const match = text.match(/.*—\s*(.+)$/);
    return match ? match[1].trim() : null;
}

/**
 * Translates Hebrew part names to English using dictionary
 */
function translatePartName(partName: string): string {
    const cleanName = partName.trim().toLowerCase();

    // Check for exact matches first
    for (const [hebrew, english] of Object.entries(PART_DICTIONARY)) {
        if (cleanName === hebrew.toLowerCase()) {
            return english;
        }
    }

    // Check for partial matches (contains)
    for (const [hebrew, english] of Object.entries(PART_DICTIONARY)) {
        if (cleanName.includes(hebrew.toLowerCase())) {
            return english;
        }
    }

    // If no translation found, return original (might be already in English)
    return partName;
}

/**
 * Ensures text contains only ASCII characters, transliterating Hebrew if needed
 */
function ensureAscii(text: string): string {
    // Remove Hebrew characters and other non-ASCII
    return text
        .replace(/[\u0590-\u05FF]/g, '') // Remove Hebrew
        .replace(/[^\x00-\x7F]/g, '') // Remove any non-ASCII
        .replace(/\s+/g, ' ') // Normalize spaces
        .trim();
}

/**
 * Builds a clean English search query for marketplace APIs
 */
export function buildCleanEnglishQuery(
    partQuery: string,
    vehicleInfo?: VehicleInfo,
    includeGenuine: boolean = true
): string {
    const queryParts: string[] = [];

    // Add vehicle information first for better relevance
    if (vehicleInfo?.manufacturer) {
        queryParts.push(vehicleInfo.manufacturer);
    }
    if (vehicleInfo?.model) {
        queryParts.push(vehicleInfo.model);
    }
    if (vehicleInfo?.year) {
        queryParts.push(vehicleInfo.year.toString());
    }

    // Handle part name translation
    let cleanPartName = partQuery.trim();

    // Handle Hebrew placeholder format
    if (isHebrewPlaceholder(cleanPartName)) {
        const englishPart = extractEnglishFromPlaceholder(cleanPartName);
        if (englishPart) {
            cleanPartName = englishPart;
        } else {
            // Fallback to dictionary translation
            cleanPartName = translatePartName(cleanPartName);
        }
    } else {
        // Try dictionary translation for Hebrew text
        cleanPartName = translatePartName(cleanPartName);
    }

    // Ensure ASCII and add to query
    cleanPartName = ensureAscii(cleanPartName);
    if (cleanPartName) {
        queryParts.push(cleanPartName);
    }

    // Add "genuine" for OEM-like searches
    if (includeGenuine) {
        queryParts.push('genuine');
    }

    // Add car part qualifier
    queryParts.push('car part');

    const result = queryParts.join(' ').trim();

    return result;
}

/**
 * Validates and cleans a search query to ensure it's suitable for marketplace APIs
 */
export function validateAndCleanQuery(query: string): string {
    if (!query?.trim()) {
        return '';
    }

    let cleaned = query.trim();

    // Remove extra whitespace
    cleaned = cleaned.replace(/\s+/g, ' ');

    // Ensure ASCII
    cleaned = ensureAscii(cleaned);

    // Minimum length check
    if (cleaned.length < 2) {
        return '';
    }

    return cleaned;
}

/**
 * Creates a search query optimized for the given platform
 */
export function buildPlatformOptimizedQuery(
    baseQuery: string,
    platformId: string,
    vehicleInfo?: VehicleInfo
): string {
    let query = buildCleanEnglishQuery(baseQuery, vehicleInfo, true);

    // Platform-specific optimizations
    switch (platformId) {
        case 'amazon':
            // Amazon works well with brand + model + year + part
            break;
        case 'ebay':
            // eBay benefits from more specific terms
            query += ' automotive';
            break;
        case 'aliexpress':
            // AliExpress works better with simpler queries
            query = buildCleanEnglishQuery(baseQuery, vehicleInfo, false);
            query += ' auto parts';
            break;
        case 'temu':
            // Temu prefers generic terms
            query += ' vehicle replacement';
            break;
    }

    return validateAndCleanQuery(query);
}

/**
 * Debug helper to show query transformations
 */
export function getQueryTransformationInfo(
    originalQuery: string,
    vehicleInfo?: VehicleInfo
): {
    original: string;
    detected: 'hebrew' | 'hebrew-placeholder' | 'english' | 'mixed';
    translated: string;
    final: string;
} {
    const detected = isHebrewPlaceholder(originalQuery)
        ? 'hebrew-placeholder'
        : /[\u0590-\u05FF]/.test(originalQuery)
            ? 'hebrew'
            : /[a-zA-Z]/.test(originalQuery)
                ? 'english'
                : 'mixed';

    const translated = translatePartName(originalQuery);
    const final = buildCleanEnglishQuery(originalQuery, vehicleInfo);

    return {
        original: originalQuery,
        detected,
        translated,
        final
    };
}
