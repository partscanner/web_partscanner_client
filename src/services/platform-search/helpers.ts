import { Platform, PlatformSearchResult } from './types';

/**
 * Construye query fallback con datos del vehículo.
 */
export function buildFallbackQuery(originalQuery: string, vehicleInfo: any): string {
  const qp: string[] = [];

  if (vehicleInfo?.manufacturer) qp.push(vehicleInfo.manufacturer);
  if (vehicleInfo?.model) qp.push(vehicleInfo.model);
  if (vehicleInfo?.year) qp.push(String(vehicleInfo.year));

  qp.push(originalQuery);
  qp.push('car part automotive');

  const fallback = qp.join(' ');
  console.log('Fallback search query:', fallback);
  return fallback;
}

/**
 * Query "enriquecida" sin fabricante (como en tu implementación original).
 */
export function buildEnhancedQuery(originalQuery: string, vehicleInfo?: any): string {
  if (!vehicleInfo) return originalQuery;

  const parts = [originalQuery];
  if (vehicleInfo.model) parts.push(vehicleInfo.model);
  if (vehicleInfo.sub_model) parts.push(vehicleInfo.sub_model);
  if (vehicleInfo.year) parts.push(String(vehicleInfo.year));

  return parts.join(' ');
}

export function generateSearchUrl(platform: Platform, query: string): string {
  const encoded = encodeURIComponent(query);
  switch (platform.id) {
    case 'amazon':
      return `${platform.baseUrl}/s?k=${encoded}`;
    default:
      return `${platform.baseUrl}/search?q=${encoded}`;
  }
}

/**
 * Imagen del vehículo para display.
 * NOTA: mantenemos el `manufacturer` tal cual (sin toLowerCase) para que matchee las claves hebreas.
 */
export function getVehicleImage(vehicleInfo?: any): string {
  if (!vehicleInfo) {
    return 'https://images.pexels.com/photos/3642618/pexels-photo-3642618.jpeg?auto=compress&cs=tinysrgb&w=400';
  }

  const manufacturer: string = vehicleInfo.manufacturer ?? '';
  const model: string = (vehicleInfo.model ?? '') as string;
  const year: number = vehicleInfo.year ?? 2020;

  const vehicleImages: Record<string, string[]> = {
    'טויוטה': [
      'https://images.pexels.com/photos/3802510/pexels-photo-3802510.jpeg?auto=compress&cs=tinysrgb&w=400',
      'https://images.pexels.com/photos/1719648/pexels-photo-1719648.jpeg?auto=compress&cs=tinysrgb&w=400',
      'https://images.pexels.com/photos/2365572/pexels-photo-2365572.jpeg?auto=compress&cs=tinysrgb&w=400',
    ],
    'הונדה': [
      'https://images.pexels.com/photos/1592384/pexels-photo-1592384.jpeg?auto=compress&cs=tinysrgb&w=400',
      'https://images.pexels.com/photos/3729464/pexels-photo-3729464.jpeg?auto=compress&cs=tinysrgb&w=400',
      'https://images.pexels.com/photos/1545743/pexels-photo-1545743.jpeg?auto=compress&cs=tinysrgb&w=400',
    ],
    'מזדה': [
      'https://images.pexels.com/photos/1545743/pexels-photo-1545743.jpeg?auto=compress&cs=tinysrgb&w=400',
      'https://images.pexels.com/photos/2365572/pexels-photo-2365572.jpeg?auto=compress&cs=tinysrgb&w=400',
      'https://images.pexels.com/photos/3729464/pexels-photo-3729464.jpeg?auto=compress&cs=tinysrgb&w=400',
    ],
    'ניסאן': [
      'https://images.pexels.com/photos/1719648/pexels-photo-1719648.jpeg?auto=compress&cs=tinysrgb&w=400',
      'https://images.pexels.com/photos/3802510/pexels-photo-3802510.jpeg?auto=compress&cs=tinysrgb&w=400',
      'https://images.pexels.com/photos/1592384/pexels-photo-1592384.jpeg?auto=compress&cs=tinysrgb&w=400',
    ],
    'יונדאי': [
      'https://images.pexels.com/photos/2365572/pexels-photo-2365572.jpeg?auto=compress&cs=tinysrgb&w=400',
      'https://images.pexels.com/photos/3729464/pexels-photo-3729464.jpeg?auto=compress&cs=tinysrgb&w=400',
      'https://images.pexels.com/photos/1545743/pexels-photo-1545743.jpeg?auto=compress&cs=tinysrgb&w=400',
    ],
    'קיה': [
      'https://images.pexels.com/photos/1592384/pexels-photo-1592384.jpeg?auto=compress&cs=tinysrgb&w=400',
      'https://images.pexels.com/photos/1719648/pexels-photo-1719648.jpeg?auto=compress&cs=tinysrgb&w=400',
      'https://images.pexels.com/photos/3802510/pexels-photo-3802510.jpeg?auto=compress&cs=tinysrgb&w=400',
    ],
    'פולקסווגן': [
      'https://images.pexels.com/photos/3729464/pexels-photo-3729464.jpeg?auto=compress&cs=tinysrgb&w=400',
      'https://images.pexels.com/photos/2365572/pexels-photo-2365572.jpeg?auto=compress&cs=tinysrgb&w=400',
      'https://images.pexels.com/photos/1545743/pexels-photo-1545743.jpeg?auto=compress&cs=tinysrgb&w=400',
    ],
    'סקודה': [
      'https://images.pexels.com/photos/1592384/pexels-photo-1592384.jpeg?auto=compress&cs=tinysrgb&w=400',
      'https://images.pexels.com/photos/1719648/pexels-photo-1719648.jpeg?auto=compress&cs=tinysrgb&w=400',
      'https://images.pexels.com/photos/3802510/pexels-photo-3802510.jpeg?auto=compress&cs=tinysrgb&w=400',
    ],
    'סיאט': [
      'https://images.pexels.com/photos/3729464/pexels-photo-3729464.jpeg?auto=compress&cs=tinysrgb&w=400',
      'https://images.pexels.com/photos/2365572/pexels-photo-2365572.jpeg?auto=compress&cs=tinysrgb&w=400',
      'https://images.pexels.com/photos/1545743/pexels-photo-1545743.jpeg?auto=compress&cs=tinysrgb&w=400',
    ],
    'רנו': [
      'https://images.pexels.com/photos/1592384/pexels-photo-1592384.jpeg?auto=compress&cs=tinysrgb&w=400',
      'https://images.pexels.com/photos/1719648/pexels-photo-1719648.jpeg?auto=compress&cs=tinysrgb&w=400',
      'https://images.pexels.com/photos/3802510/pexels-photo-3802510.jpeg?auto=compress&cs=tinysrgb&w=400',
    ],
    "פיג'ו": [
      'https://images.pexels.com/photos/3729464/pexels-photo-3729464.jpeg?auto=compress&cs=tinysrgb&w=400',
      'https://images.pexels.com/photos/2365572/pexels-photo-2365572.jpeg?auto=compress&cs=tinysrgb&w=400',
      'https://images.pexels.com/photos/1545743/pexels-photo-1545743.jpeg?auto=compress&cs=tinysrgb&w=400',
    ],
    'אופל': [
      'https://images.pexels.com/photos/1592384/pexels-photo-1592384.jpeg?auto=compress&cs=tinysrgb&w=400',
      'https://images.pexels.com/photos/1719648/pexels-photo-1719648.jpeg?auto=compress&cs=tinysrgb&w=400',
      'https://images.pexels.com/photos/3802510/pexels-photo-3802510.jpeg?auto=compress&cs=tinysrgb&w=400',
    ],
    'סופרב': [
      'https://images.pexels.com/photos/3729464/pexels-photo-3729464.jpeg?auto=compress&cs=tinysrgb&w=400',
      'https://images.pexels.com/photos/2365572/pexels-photo-2365572.jpeg?auto=compress&cs=tinysrgb&w=400',
      'https://images.pexels.com/photos/1545743/pexels-photo-1545743.jpeg?auto=compress&cs=tinysrgb&w=400',
    ],
    'פורד': [
      'https://images.pexels.com/photos/1592384/pexels-photo-1592384.jpeg?auto=compress&cs=tinysrgb&w=400',
      'https://images.pexels.com/photos/1719648/pexels-photo-1719648.jpeg?auto=compress&cs=tinysrgb&w=400',
      'https://images.pexels.com/photos/3802510/pexels-photo-3802510.jpeg?auto=compress&cs=tinysrgb&w=400',
    ],

  };

  const manufacturerImages = vehicleImages[manufacturer];
  if (manufacturerImages && manufacturerImages.length) {
    // hash estable por modelo para elegir imagen consistente
    const modelHash = (model || '').split('').reduce((a: number, ch: string) => {
      a = ((a << 5) - a) + ch.charCodeAt(0);
      return a & a;
    }, 0);
    const idx = Math.abs(modelHash) % manufacturerImages.length;
    return manufacturerImages[idx];
  }

  const defaults = [
    'https://images.pexels.com/photos/3642618/pexels-photo-3642618.jpeg?auto=compress&cs=tinysrgb&w=400',
    'https://images.pexels.com/photos/1592384/pexels-photo-1592384.jpeg?auto=compress&cs=tinysrgb&w=400',
    'https://images.pexels.com/photos/1719648/pexels-photo-1719648.jpeg?auto=compress&cs=tinysrgb&w=400',
    'https://images.pexels.com/photos/3802510/pexels-photo-3802510.jpeg?auto=compress&cs=tinysrgb&w=400',
  ];
  return defaults[year % defaults.length];
}

export function adjustPriceForPlatform(basePrice: number, platformId: string): number {
  const variations: Record<string, number> = {
    amazon: 1.1,
    halafim: 1.0,
    autoplus: 1.15,
    motonet: 1.05,
  };
  const mult = variations[platformId] ?? 1.0;
  return Math.round(basePrice * mult * (0.9 + Math.random() * 0.2));
}

export function adjustRatingForPlatform(baseRating: number, platformId: string): number {
  const variations: Record<string, number> = {
    amazon: 0.2,
    halafim: 0.1,
    autoplus: 0.15,
    motonet: 0.0,
  };
  const adj = (variations[platformId] ?? 0) + (Math.random() * 0.4 - 0.2);
  return Math.max(3.0, Math.min(5.0, baseRating + adj));
}

export function getDeliveryTimeForPlatform(platformId: string): string {
  const delivery: Record<string, string[]> = {
    amazon: ['2-5 ימי עסקים', '1-3 ימי עסקים', '3-7 ימי עסקים'],
    halafim: ['משלוח מיידי', '24 שעות', '2-3 ימי עסקים'],
    autoplus: ['איסוף מהחנות', 'משלוח מיידי', '1-2 ימי עסקים'],
    motonet: ['משלוח מיידי', '24-48 שעות'],
  };
  const opts = delivery[platformId] ?? ['2-3 ימי עסקים'];
  return opts[Math.floor(Math.random() * opts.length)];
}

export function getLocationForPlatform(platformId: string): string {
  const locs: Record<string, string[]> = {
    amazon: ['ארה"ב', 'גרמניה', 'בריטניה'],
    halafim: ['תל אביב', 'חיפה', 'ירושלים'],
    autoplus: ['רמת גן', 'פתח תקווה', 'חולון'],
    motonet: ['הרצליה', 'רעננה', 'כפר סבא'],
  };
  const opts = locs[platformId] ?? ['תל אביב'];
  return opts[Math.floor(Math.random() * opts.length)];
}

export function getSupplierForPlatform(platformName: string, fallback: string): string {
  const suppliers: Record<string, string[]> = {
    Amazon: ['Automotive Depot', 'Prime Auto Parts', 'Car Components Plus'],
    'חלפים ישראל': ['חלפים מקצועיים', 'אוטו חלקים', '‌رכב שירותים'],
    'אוטו פלוס': ['אוטו פלוס סניף', 'חלקי רכב פלוס', 'שירותי רכב'],
    'מוטו נט': ['מוטו נט ספקים', 'חלקי רכב דיגיטל', 'אוטו טק'],
  };
  const list = suppliers[platformName] ?? [fallback];
  return list[Math.floor(Math.random() * list.length)];
}

export function getPhoneForPlatform(platformId: string): string {
  const phones: Record<string, string> = {
    amazon: '+1-206-266-1000',
    halafim: '03-1234567',
    autoplus: '03-2345678',
    motonet: '03-4567890',
  };
  return phones[platformId] ?? '03-1234567';
}

export function getAvailabilityForPlatform(platformId: string): string {
  const availability: Record<string, string[]> = {
    amazon: ['זמין במלאי', 'משלוח מהיר', 'יגיע בעוד 2-5 ימים'],
    halafim: ['זמין במלאי', 'יגיע בעוד יום', 'זמין להזמנה'],
    autoplus: ['זמין במלאי', 'איסוף מהחנות', 'משלוח מיידי'],
    motonet: ['זמין במלאי', 'יגיע בעוד יום', 'במלאי מוגבל'],
  };
  const opts = availability[platformId] ?? ['זמין במלאי'];
  return opts[Math.floor(Math.random() * opts.length)];
}

export function getStockStatusForPlatform(platformId: string): boolean {
  const prob: Record<string, number> = {
    amazon: 0.85,
    halafim: 0.7,
    autoplus: 0.8,
    motonet: 0.75,
  };
  const p = prob[platformId] ?? 0.7;
  return Math.random() < p;
}

export function getDiscountForPlatform(platformId: string): number | undefined {
  const prob: Record<string, number> = {
    amazon: 0.4,
    halafim: 0.3,
    autoplus: 0.2,
    motonet: 0.35,
  };
  const p = prob[platformId] ?? 0.3;
  if (Math.random() < p) return Math.floor(Math.random() * 30) + 5; // 5–35%
  return undefined;
}

export function getConditionForPlatform(): string {
  return 'חדש';
}

export function getWarrantyForPlatform(platformId: string): number {
  const warranties: Record<string, number[]> = {
    amazon: [12, 18, 24],
    temu: [3, 6, 12],
  };
  const opts = warranties[platformId] ?? [12];
  return opts[Math.floor(Math.random() * opts.length)];
}

/**
 * Mock base results que luego se “plataformizan”.
 */
export function getBaseResultsForQuery(query: string, vehicleInfo?: any) {
  const lower = query.toLowerCase();
  const vehicleImage = getVehicleImage(vehicleInfo);

  if (lower.includes('בלם') || lower.includes('brake')) {
    return [
      {
        title: `בלמים קדמיים ${vehicleInfo ? `${vehicleInfo.model} ${vehicleInfo.sub_model || ''}` : 'כללי'}`,
        partNumber: `BR-${vehicleInfo?.year || '2020'}-001`,
        price: 450,
        image: vehicleImage,
        rating: 4.8,
        description: 'בלמים קדמיים איכותיים עם אחריות מלאה',
        supplierName: 'חלקי בלמים מקצועיים',
        condition: 'חדש',
        warrantyMonths: 12,
        originalPrice: 520,
      },
      {
        title: `דיסקי בלמים אחוריים ${vehicleInfo ? `${vehicleInfo.model} ${vehicleInfo.sub_model || ''}` : 'כללי'}`,
        partNumber: `BD-${vehicleInfo?.year || '2020'}-002`,
        price: 320,
        image: vehicleImage,
        rating: 4.6,
        description: 'דיסקי בלמים מקוריים איכותיים',
        supplierName: 'דיסקים ובלמים',
        condition: 'חדש',
        warrantyMonths: 18,
        originalPrice: 380,
      },
    ];
  }

  if (lower.includes('פילטר') || lower.includes('filter')) {
    return [
      {
        title: `פילטר שמן ${vehicleInfo ? `${vehicleInfo.model} ${vehicleInfo.sub_model || ''}` : 'כללי'}`,
        partNumber: `OF-${vehicleInfo?.year || '2020'}-205`,
        price: 89,
        image: vehicleImage,
        rating: 4.6,
        description: 'פילטר שמן מקורי איכותי',
        supplierName: 'פילטרים ישראל',
        condition: 'חדש',
        warrantyMonths: 6,
        originalPrice: 110,
      },
      {
        title: `פילטר אוויר ${vehicleInfo ? `${vehicleInfo.model} ${vehicleInfo.sub_model || ''}` : 'כללי'}`,
        partNumber: `AF-${vehicleInfo?.year || '2020'}-105`,
        price: 65,
        image: vehicleImage,
        rating: 4.4,
        description: 'פילטר אוויר איכותי לביצועים מיטביים',
        supplierName: 'פילטרים מקצועיים',
        condition: 'חדש',
        warrantyMonths: 12,
        originalPrice: 85,
      },
    ];
  }

  if (lower.includes('מצבר') || lower.includes('battery')) {
    return [
      {
        title: 'מצבר 12V 70AH',
        partNumber: 'BAT-070-12V',
        price: 680,
        image: vehicleImage,
        rating: 4.9,
        description: 'מצבר איכותי לכל סוגי הרכבים',
        supplierName: 'מצברים פלוס',
        condition: 'חדש',
        warrantyMonths: 24,
        originalPrice: 750,
      },
    ];
  }

  if (lower.includes('שמן') || lower.includes('oil')) {
    return [
      {
        title: `שמן מנוע 5W-30 ${vehicleInfo ? `${vehicleInfo.model} ${vehicleInfo.sub_model || ''}` : 'כללי'}`,
        partNumber: `OIL-5W30-4L`,
        price: 180,
        image: vehicleImage,
        rating: 4.7,
        description: 'שמן מנוע סינטטי איכותי 4 ליטר',
        supplierName: 'שמנים מקצועיים',
        condition: 'חדש',
        warrantyMonths: 6,
        originalPrice: 220,
      },
    ];
  }

  return [
    {
      title: `${query} ${vehicleInfo ? `עבור ${vehicleInfo.model} ${vehicleInfo.sub_model || ''}` : ''}`,
      partNumber: `GEN-${vehicleInfo?.year || '2020'}-001`,
      price: 250,
      image: vehicleImage,
      rating: 4.5,
      description: `חלק איכותי עבור ${query}`,
      supplierName: 'חלקי רכב כללי',
      condition: 'חדש',
      warrantyMonths: 12,
      originalPrice: 300,
    },
    {
      title: `${query} - גרסה משופרת`,
      partNumber: `ADV-${vehicleInfo?.year || '2020'}-002`,
      price: 380,
      image: vehicleImage,
      rating: 4.7,
      description: `גרסה משופרת של ${query} עם ביצועים טובים יותר`,
      supplierName: 'חלקים מתקדמים',
      condition: 'חדש',
      warrantyMonths: 18,
      originalPrice: 450,
    },
  ];
}

/**
 * Aplica variaciones por plataforma a resultados base.
 */
export function platformizeResults(
  platform: Platform,
  baseResults: any[],
  query: string
): PlatformSearchResult[] {
  return baseResults.map((base, index) => ({
    ...base,
    id: `${platform.id}-${index}`,
    platform: platform.name,
    url: generateSearchUrl(platform, query),
    price: adjustPriceForPlatform(base.price, platform.id),
    rating: adjustRatingForPlatform(base.rating, platform.id),
    deliveryTime: getDeliveryTimeForPlatform(platform.id),
    location: getLocationForPlatform(platform.id),
    supplierName: getSupplierForPlatform(platform.name, base.supplierName),
    supplierPhone: getPhoneForPlatform(platform.id),
    availability: getAvailabilityForPlatform(platform.id),
    inStock: getStockStatusForPlatform(platform.id),
    discount: getDiscountForPlatform(platform.id),
    condition: getConditionForPlatform(),
    warrantyMonths: getWarrantyForPlatform(platform.id),
  }));
}
