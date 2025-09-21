// Mock vehicle data
export const mockVehicleInfo = {
    license_number: '12345678',
    manufacturer: 'Toyota',
    model: 'Corolla',
    sub_model: 'Cross',
    year: '2020',
    engine_type: '1.8L',
    chassis_number: 'JTDKB20U123456789',
    color: 'White'
}

// Mock OEM data
export const mockOEMResult = {
    partNumber: '90311-50014',
    cleanSearch: 'Toyota Corolla 2020 brake pad front OEM 90311-50014',
    translated: 'רפידות בלמים קדמיות - brake pads front',
    confidence: 0.95
}

// Mock platform search results
export const mockPlatformSearchResults = [
    {
        title: 'Genuine Toyota Brake Pads Front 90311-50014',
        priceValue: 89.99,
        currency: 'USD',
        image: 'https://example.com/image1.jpg',
        link: 'https://amazon.com/dp/B001EXAMPLE1',
        source: 'amazon' as const,
        priceDisplay: '$89.99',
        sellerName: 'Toyota Parts Direct',
        sellerRating: 4.8,
        condition: 'new' as const,
        shippingCost: 12.50,
        deliveryEstimate: '2-3 business days',
        isMatch: true,
        confidence: 0.95,
        matchedOEM: '90311-50014'
    },
    {
        title: 'Compatible Brake Pads for Toyota Corolla',
        priceValue: 45.99,
        currency: 'USD',
        image: 'https://example.com/image2.jpg',
        link: 'https://ebay.com/itm/123456789',
        source: 'ebay' as const,
        priceDisplay: '$45.99',
        sellerName: 'AutoParts Plus',
        sellerRating: 4.2,
        condition: 'new' as const,
        shippingCost: 0,
        deliveryEstimate: '5-7 business days',
        isMatch: false,
        confidence: 0.72,
        matchedOEM: null
    }
]

// Mock installation services
export const mockInstallationServices = [
    {
        id: '1',
        name: 'מוסך אמיר המומחה',
        rating: 4.8,
        reviewCount: 156,
        distance: '2.3 ק"מ',
        estimatedPrice: '₪80-120',
        specialties: ['בלמים', 'תחזוקה שוטפת'],
        address: 'רח\' הרצל 45, תל אביב',
        phone: '03-1234567',
        workingHours: 'א\'-ה\' 08:00-18:00',
        isVerified: true,
        warranty: '6 חודשים'
    },
    {
        id: '2',
        name: 'מרכז שירות דיוויד',
        rating: 4.6,
        reviewCount: 89,
        distance: '3.1 ק"מ',
        estimatedPrice: '₪70-100',
        specialties: ['מערכת בלמים', 'צמיגים'],
        address: 'רח\' בן גוריון 12, רמת גן',
        phone: '03-7654321',
        workingHours: 'א\'-ה\' 07:30-17:30',
        isVerified: true,
        warranty: '3 חודשים'
    }
]

// Mock validation states
export const mockValidationValid = {
    isValid: true,
    message: 'vehicle.input.validNumber'
}

export const mockValidationInvalid = {
    isValid: false,
    message: 'vehicle.input.invalidNumber'
}

// Mock search state
export const mockSearchState = {
    currentStep: 'VEHICLE_INPUT' as const,
    vehicleNumber: '12345678',
    vehicleInfo: mockVehicleInfo,
    vehicleValidation: mockValidationValid,
    partQuery: 'brake pads front',
    selectedCategoryId: 'brakes',
    selectedPlatforms: ['amazon', 'ebay'],
    searchResults: mockPlatformSearchResults,
    searchProgress: {
        amazon: { isSearching: false, isComplete: true, resultsCount: 1 },
        ebay: { isSearching: false, isComplete: true, resultsCount: 1 }
    },
    isLoading: false,
    selectedPart: null,
    installationServices: mockInstallationServices,
    filters: {
        condition: [] as string[],
        priceRange: [0, 1000] as [number, number],
        inStockOnly: false,
        sortBy: 'price' as const
    },
    errorMessage: null
}
