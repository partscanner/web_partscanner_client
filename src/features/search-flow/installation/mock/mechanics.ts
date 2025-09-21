/**
 * Mock Mechanics Data for Installation Step
 * 
 * Hardcoded data for 8 mechanic/installation service providers.
 * No PII - uses masked phone numbers and placeholder avatars.
 */

export interface MockMechanic {
    id: string;
    name: string;
    rating: number; // 0-5 scale
    distanceKm: number;
    city: string;
    phoneMasked: string; // Masked phone number
    services: string[];
    avatarUrl: string; // Placeholder avatar
}

export const mockMechanics: MockMechanic[] = [
    {
        id: 'mech-001',
        name: 'דני מוסך טכנולוגיה',
        rating: 4.8,
        distanceKm: 2.1,
        city: 'תל אביב',
        phoneMasked: '050-XXX-1234',
        services: ['מערכת בלמים', 'מתלים', 'מזגן', 'אבחונים'],
        avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face'
    },
    {
        id: 'mech-002',
        name: 'מוסך אלון פרימיום',
        rating: 4.9,
        distanceKm: 1.8,
        city: 'רמת גן',
        phoneMasked: '052-XXX-5678',
        services: ['החלפת שמנים', 'פילטרים', 'בדיקות תקופתיות'],
        avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face'
    },
    {
        id: 'mech-003',
        name: 'יוסי מומחה לטורבו',
        rating: 4.7,
        distanceKm: 3.5,
        city: 'פתח תקווה',
        phoneMasked: '053-XXX-9012',
        services: ['מערכות טורבו', 'מנועים', 'תיקונים מתקדמים'],
        avatarUrl: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150&h=150&fit=crop&crop=face'
    },
    {
        id: 'mech-004',
        name: 'מוסך הכוכב - רונן',
        rating: 4.6,
        distanceKm: 4.2,
        city: 'גבעתיים',
        phoneMasked: '054-XXX-3456',
        services: ['חשמל רכב', 'אלקטרוניקה', 'מערכות ניווט'],
        avatarUrl: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&h=150&fit=crop&crop=face'
    },
    {
        id: 'mech-005',
        name: 'אמיר - שרות מהיר',
        rating: 4.5,
        distanceKm: 5.0,
        city: 'חולון',
        phoneMasked: '055-XXX-7890',
        services: ['צמיגים', 'איזון גלגלים', 'בדיקות בטיחות'],
        avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=face'
    },
    {
        id: 'mech-006',
        name: 'מוסך המקצוענים - שי',
        rating: 4.4,
        distanceKm: 6.1,
        city: 'בת ים',
        phoneMasked: '056-XXX-2345',
        services: ['תיבות הילוכים', 'מערכת הנעה', 'דיפרנציאל'],
        avatarUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&h=150&fit=crop&crop=face'
    },
    {
        id: 'mech-007',
        name: 'טל - מוסך בוטיק',
        rating: 4.3,
        distanceKm: 7.8,
        city: 'ראשון לציון',
        phoneMasked: '057-XXX-6789',
        services: ['פחחות וצבע', 'תיקוני תאונות', 'ליטוש'],
        avatarUrl: 'https://images.unsplash.com/photo-1542909168-82c3e7fdca5c?w=150&h=150&fit=crop&crop=face'
    },
    {
        id: 'mech-008',
        name: 'מוסך דוד והבנים',
        rating: 4.2,
        distanceKm: 8.5,
        city: 'הרצליה',
        phoneMasked: '058-XXX-0123',
        services: ['כל סוגי התיקונים', 'שרות מקיף', 'אחריות מורחבת'],
        avatarUrl: 'https://images.unsplash.com/photo-1566492031773-4f4e44671d66?w=150&h=150&fit=crop&crop=face'
    }
];
