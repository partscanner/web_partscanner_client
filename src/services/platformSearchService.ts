// Shim de compatibilidad: reexporta el servicio refactorizado
export * from './platform-search';


// // Platform search service for searching parts across multiple platforms
// import { AmazonApiService } from './amazonApiService';
// import { ChatGPTOEMService } from './chatgptOemService';
// import { setAmazonDebugLogger } from './amazonApiService';
// import { setChatGPTDebugLogger } from './chatgptOemService';

// // Global debug logger instance
// let globalAddLog: ((type: any, message: string, platform?: string, data?: any) => void) | null = null;

// export const setPlatformDebugLogger = (addLog: (type: any, message: string, platform?: string, data?: any) => void) => {
//   globalAddLog = addLog;
//   // Set debug loggers for all services
//   setAmazonDebugLogger(addLog);
//   setChatGPTDebugLogger(addLog);
// };

// export interface PlatformSearchResult {
//   id: string;
//   title: string;
//   partNumber: string;
//   price: number;
//   platform: string;
//   image: string;
//   additionalImages?: string[]; // תמונות נוספות מחיפוש Google
//   rating: number;
//   availability: string;
//   description: string;
//   supplierName: string;
//   supplierPhone: string;
//   condition: string;
//   warrantyMonths: number;
//   deliveryTime: string;
//   location: string;
//   inStock: boolean;
//   originalPrice?: number;
//   discount?: number;
//   url: string;
// }

// export interface Platform {
//   id: string;
//   name: string;
//   logo: string;
//   description: string;
//   baseUrl: string;
//   isActive: boolean;
//   searchDelay: number; // Simulate different response times
// }

// export class PlatformSearchService {
//   private static platforms: Platform[] = [
//     {
//       id: 'amazon',
//       name: 'Amazon',
//       logo: '📦',
//       description: 'חלקי רכב איכותיים עם משלוח מהיר',
//       baseUrl: 'https://www.amazon.com',
//       isActive: true,
//       searchDelay: 1200
//     }
//   ];

//   static getPlatforms(): Platform[] {
//     return this.platforms;
//   }

//   static async searchInPlatform(
//     platformId: string,
//     query: string,
//     vehicleInfo?: any
//   ): Promise<PlatformSearchResult[]> {
//     const platform = this.platforms.find(p => p.id === platformId);
//     if (!platform) return [];

//     // אם זה Amazon, נשתמש רק ב-API האמיתי
//     if (platformId === 'amazon') {
//       const results = await this.searchRealAmazon(query, vehicleInfo);

//       // אם לא נמצאו תוצאות ויש מידע על הרכב, ננסה חיפוש עם פרטי הרכב
//       if (results.length === 0 && vehicleInfo) {
//         console.log('Amazon: No results found, trying fallback search with vehicle info');
//         const fallbackQuery = this.buildFallbackQuery(query, vehicleInfo);
//         // Add delay to prevent rate limiting
//         await new Promise(resolve => setTimeout(resolve, 10000));
//         return await this.searchRealAmazon(fallbackQuery, vehicleInfo);
//       }

//       return results;
//     }

//     // בניית מחרוזת חיפוש עם פרטי הרכב
//     const enhancedQuery = this.buildEnhancedQuery(query, vehicleInfo);
//     // Simulate API call delay
//     await new Promise(resolve => setTimeout(resolve, platform.searchDelay));

//     // Generate mock results specific to each platform
//     return this.generatePlatformResults(platform, enhancedQuery, vehicleInfo);
//   }

//   /**
//    * בניית מחרוזת חיפוש חלופית עם פרטי הרכב
//    */
//   private static buildFallbackQuery(originalQuery: string, vehicleInfo: any): string {
//     const queryParts = [];

//     // הוספת יצרן ודגם הרכב
//     if (vehicleInfo.manufacturer) {
//       queryParts.push(vehicleInfo.manufacturer);
//     }
//     if (vehicleInfo.model) {
//       queryParts.push(vehicleInfo.model);
//     }

//     // הוספת שנת הייצור
//     if (vehicleInfo.year) {
//       queryParts.push(vehicleInfo.year.toString());
//     }

//     // הוספת שאילתת החיפוש המקורית
//     queryParts.push(originalQuery);

//     // הוספת מילות מפתח כלליות לחלקי רכב
//     queryParts.push('car part automotive');

//     const fallbackQuery = queryParts.join(' ');
//     console.log('Fallback search query:', fallbackQuery);
//     return fallbackQuery;
//   }


//   /**
//    * חיפוש משופר עם ChatGPT לקבלת מק"ט OEM ואז חיפוש באמזון
//    */
//   static async searchWithOEMEnhancement(
//     platformId: string,
//     query: string,
//     vehicleInfo?: any
//   ): Promise<PlatformSearchResult[]> {
//     try {
//       // בניית שאילתת חיפוש מפורטת
//       let searchQuery = query;
//       if (vehicleInfo) {
//         const vehicleParts = [
//           vehicleInfo.manufacturer,
//           vehicleInfo.model,
//           vehicleInfo.sub_model
//         ].filter(Boolean);

//         if (vehicleParts.length > 0) {
//           searchQuery = `${vehicleParts.join(' ')} ${query}`;
//         }
//       }

//       // לוג תחילת חיפוש OEM
//       if (globalAddLog) {
//         globalAddLog('oem', `מתחיל חיפוש מק"ט OEM עבור: "${searchQuery}"`, 'chatgpt', {
//           originalQuery: query,
//           enhancedQuery: searchQuery,
//           vehicleInfo
//         });
//       }

//       const oemResult = await ChatGPTOEMService.findOEMWithRetry(vehicleInfo, query);

//       if (oemResult && oemResult.partNumber) {
//         // לוג מק"ט שנמצא
//         if (globalAddLog) {
//           globalAddLog('oem', `נמצא מק"ט OEM: ${oemResult.partNumber} (ביטחון: ${oemResult.confidence}%)`, 'chatgpt', oemResult);
//         }

//         // חיפוש עם המק"ט בפלטפורמה המבוקשת
//         let oemResults: PlatformSearchResult[] = [];

//         // לוג חיפוש עם המק"ט
//         if (globalAddLog) {
//           globalAddLog('search', `מחפש עם מק"ט OEM ב-${platformId}: "${oemResult.partNumber}"`, platformId, {
//             partNumber: oemResult.partNumber,
//             platform: platformId
//           });
//         }

//         if (platformId === 'amazon') {
//           oemResults = await this.searchRealAmazon(oemResult.partNumber, vehicleInfo);
//         }

//         // אם מצאנו תוצאות עם המק"ט, נחזיר אותן
//         if (oemResults.length > 0) {
//           // לוג תוצאות שנמצאו
//           if (globalAddLog) {
//             globalAddLog('result', `נמצאו ${oemResults.length} תוצאות עם מק"ט OEM ב-${platformId}`, platformId, {
//               resultsCount: oemResults.length,
//               partNumber: oemResult.partNumber
//             });
//           }

//           // נוסיף מידע על המק"ט לתוצאות
//           return oemResults.map(result => ({
//             ...result,
//             additionalInfo: {
//               ...(result.additionalInfo || {}),
//               oemPartNumber: oemResult.partNumber,
//               oemConfidence: oemResult.confidence,
//               searchMethod: `ChatGPT + ${platformId}`,
//               originalQuery: searchQuery
//             }
//           }));
//         } else {
//           // לוג אי מציאת תוצאות
//           if (globalAddLog) {
//             globalAddLog('search', `לא נמצאו תוצאות עם מק"ט OEM ב-${platformId}, עובר לחיפוש רגיל`, platformId, {
//               partNumber: oemResult.partNumber
//             });
//           }
//           // עיכוב של 15 שניות לפני חיפוש רגיל כדי למנוע rate limiting
//           await new Promise(resolve => setTimeout(resolve, 15000));
//         }
//       } else {
//         // לוג אי מציאת מק"ט
//         if (globalAddLog) {
//           globalAddLog('oem', 'לא נמצא מק"ט OEM, עובר לחיפוש רגיל', 'chatgpt', {
//             searchQuery
//           });
//         }
//       }

//       // אם לא מצאנו מק"ט או לא מצאנו תוצאות, נחזור לחיפוש רגיל
//       if (globalAddLog) {
//         globalAddLog('search', `חוזר לחיפוש רגיל ב-${platformId}`, platformId);
//       }
//       return await this.searchInPlatform(platformId, query, vehicleInfo);

//     } catch (error) {
//       console.error('שגיאה בחיפוש משופר עם OEM:', error);

//       // לוג שגיאה
//       if (globalAddLog) {
//         globalAddLog('error', `שגיאה בחיפוש OEM: ${error instanceof Error ? error.message : 'שגיאה לא ידועה'}`, platformId, error);
//       }

//       return await this.searchInPlatform(platformId, query, vehicleInfo);
//     }
//   }
//   /**
//    * חיפוש אמיתי באמזון באמצעות RapidAPI
//    */
//   private static async searchRealAmazon(
//     query: string,
//     vehicleInfo?: any
//   ): Promise<PlatformSearchResult[]> {
//     try {
//       const amazonProducts = await AmazonApiService.searchCarParts(query, vehicleInfo);

//       // אם לא נמצאו תוצאות אמיתיות, נחזיר רשימה ריקה
//       if (!amazonProducts || amazonProducts.length === 0) {
//         console.log('Amazon: No real products found, returning empty results');
//         return [];
//       }

//       return amazonProducts.map(product =>
//         AmazonApiService.convertToSearchResult(product)
//       ).slice(0, 6); // מגבילים ל-6 תוצאות
//     } catch (error) {
//       console.error('Error searching real Amazon:', error);
//       // במקרה של שגיאה, נחזיר רשימה ריקה
//       console.log('Amazon: API error, returning empty results');
//       return [];
//     }
//   }


//   static async searchAllPlatforms(
//     selectedPlatformIds: string[],
//     query: string,
//     vehicleInfo?: any,
//     onPlatformComplete?: (platformId: string, results: PlatformSearchResult[]) => void,
//     useOEMEnhancement: boolean = false
//   ): Promise<PlatformSearchResult[]> {
//     const allResults: PlatformSearchResult[] = [];

//     // חיפוש עוקב (לא במקביל) כדי למנוע חריגה מהגבלות API
//     for (let i = 0; i < selectedPlatformIds.length; i++) {
//       const platformId = selectedPlatformIds[i];

//       try {
//         // עיכוב בין בקשות כדי למנוע שגיאות 429
//         if (i > 0) {
//           await new Promise(resolve => setTimeout(resolve, 10000)); // 10 שניות עיכוב
//         }

//         const results = useOEMEnhancement
//           ? await this.searchWithOEMEnhancement(platformId, query, vehicleInfo, onOEMFound)
//           : await this.searchInPlatform(platformId, query, vehicleInfo);

//         if (onPlatformComplete) {
//           onPlatformComplete(platformId, results);
//         }

//         allResults.push(...results);
//       } catch (error) {
//         console.error(`Error searching in platform ${platformId}:`, error);
//         if (onPlatformComplete) {
//           onPlatformComplete(platformId, []);
//         }
//       }
//     }

//     return allResults;
//   }

//   private static generatePlatformResults(
//     platform: Platform,
//     query: string,
//     vehicleInfo?: any
//   ): PlatformSearchResult[] {
//     const baseResults = this.getBaseResultsForQuery(query, vehicleInfo);

//     return baseResults.map((baseResult, index) => ({
//       ...baseResult,
//       id: `${platform.id}-${index}`,
//       platform: platform.name,
//       url: this.generateSearchUrl(platform, query),
//       // Add platform-specific variations
//       price: this.adjustPriceForPlatform(baseResult.price, platform.id),
//       rating: this.adjustRatingForPlatform(baseResult.rating, platform.id),
//       deliveryTime: this.getDeliveryTimeForPlatform(platform.id),
//       location: this.getLocationForPlatform(platform.id),
//       supplierName: this.getSupplierForPlatform(platform.name, baseResult.supplierName),
//       supplierPhone: this.getPhoneForPlatform(platform.id),
//       availability: this.getAvailabilityForPlatform(platform.id),
//       inStock: this.getStockStatusForPlatform(platform.id),
//       discount: this.getDiscountForPlatform(platform.id),
//       condition: this.getConditionForPlatform(platform.id),
//       warrantyMonths: this.getWarrantyForPlatform(platform.id)
//     }));
//   }

//   private static generateSearchUrl(platform: Platform, query: string): string {
//     // עבור URL, נשתמש במחרוזת החיפוש המלאה
//     const encodedQuery = encodeURIComponent(query);

//     switch (platform.id) {
//       case 'amazon':
//         return `${platform.baseUrl}/s?k=${encodedQuery}`;
//       default:
//         return `${platform.baseUrl}/search?q=${encodedQuery}`;
//     }
//   }

//   /**
//    * בניית מחרוזת חיפוש משופרת עם פרטי הרכב
//    */
//   private static buildEnhancedQuery(originalQuery: string, vehicleInfo?: any): string {
//     if (!vehicleInfo) {
//       return originalQuery;
//     }

//     const parts = [originalQuery];

//     // הוספת רק הדגם (בלי יצרן)
//     if (vehicleInfo.model) {
//       parts.push(vehicleInfo.model);
//     }

//     // הוספת תת דגם אם קיים
//     if (vehicleInfo.sub_model) {
//       parts.push(vehicleInfo.sub_model);
//     }

//     // הוספת שנת הייצור
//     if (vehicleInfo.year) {
//       parts.push(vehicleInfo.year.toString());
//     }

//     return parts.join(' ');
//   }

//   private static getBaseResultsForQuery(query: string, vehicleInfo?: any) {
//     const lowerQuery = query.toLowerCase();

//     // קבלת תמונה של הרכב
//     const vehicleImage = this.getVehicleImage(vehicleInfo);

//     // Different base results based on search query
//     if (lowerQuery.includes('בלם') || lowerQuery.includes('brake')) {
//       return [
//         {
//           title: `בלמים קדמיים ${vehicleInfo ? `${vehicleInfo.model} ${vehicleInfo.sub_model || ''}` : 'כללי'}`,
//           partNumber: `BR-${vehicleInfo?.year || '2020'}-001`,
//           price: 450,
//           image: vehicleImage,
//           rating: 4.8,
//           description: 'בלמים קדמיים איכותיים עם אחריות מלאה',
//           supplierName: 'חלקי בלמים מקצועיים',
//           condition: 'חדש',
//           warrantyMonths: 12,
//           originalPrice: 520
//         },
//         {
//           title: `דיסקי בלמים אחוריים ${vehicleInfo ? `${vehicleInfo.model} ${vehicleInfo.sub_model || ''}` : 'כללי'}`,
//           partNumber: `BD-${vehicleInfo?.year || '2020'}-002`,
//           price: 320,
//           image: vehicleImage,
//           rating: 4.6,
//           description: 'דיסקי בלמים מקוריים איכותיים',
//           supplierName: 'דיסקים ובלמים',
//           condition: 'חדש',
//           warrantyMonths: 18,
//           originalPrice: 380
//         }
//       ];
//     }

//     if (lowerQuery.includes('פילטר') || lowerQuery.includes('filter')) {
//       return [
//         {
//           title: `פילטר שמן ${vehicleInfo ? `${vehicleInfo.model} ${vehicleInfo.sub_model || ''}` : 'כללי'}`,
//           partNumber: `OF-${vehicleInfo?.year || '2020'}-205`,
//           price: 89,
//           image: vehicleImage,
//           rating: 4.6,
//           description: 'פילטר שמן מקורי איכותי',
//           supplierName: 'פילטרים ישראל',
//           condition: 'חדש',
//           warrantyMonths: 6,
//           originalPrice: 110
//         },
//         {
//           title: `פילטר אוויר ${vehicleInfo ? `${vehicleInfo.model} ${vehicleInfo.sub_model || ''}` : 'כללי'}`,
//           partNumber: `AF-${vehicleInfo?.year || '2020'}-105`,
//           price: 65,
//           image: vehicleImage,
//           rating: 4.4,
//           description: 'פילטר אוויר איכותי לביצועים מיטביים',
//           supplierName: 'פילטרים מקצועיים',
//           condition: 'חדש',
//           warrantyMonths: 12,
//           originalPrice: 85
//         }
//       ];
//     }

//     if (lowerQuery.includes('מצבר') || lowerQuery.includes('battery')) {
//       return [
//         {
//           title: 'מצבר 12V 70AH',
//           partNumber: 'BAT-070-12V',
//           price: 680,
//           image: vehicleImage,
//           rating: 4.9,
//           description: 'מצבר איכותי לכל סוגי הרכבים',
//           supplierName: 'מצברים פלוס',
//           condition: 'חדש',
//           warrantyMonths: 24,
//           originalPrice: 750
//         }
//       ];
//     }

//     if (lowerQuery.includes('שמן') || lowerQuery.includes('oil')) {
//       return [
//         {
//           title: `שמן מנוע 5W-30 ${vehicleInfo ? `${vehicleInfo.model} ${vehicleInfo.sub_model || ''}` : 'כללי'}`,
//           partNumber: `OIL-5W30-4L`,
//           price: 180,
//           image: vehicleImage,
//           rating: 4.7,
//           description: 'שמן מנוע סינטטי איכותי 4 ליטר',
//           supplierName: 'שמנים מקצועיים',
//           condition: 'חדש',
//           warrantyMonths: 6,
//           originalPrice: 220
//         }
//       ];
//     }

//     // Default results for general search
//     return [
//       {
//         title: `${query} ${vehicleInfo ? `עבור ${vehicleInfo.model} ${vehicleInfo.sub_model || ''}` : ''}`,
//         partNumber: `GEN-${vehicleInfo?.year || '2020'}-001`,
//         price: 250,
//         image: vehicleImage,
//         rating: 4.5,
//         description: `חלק איכותי עבור ${query}`,
//         supplierName: 'חלקי רכב כללי',
//         condition: 'חדש',
//         warrantyMonths: 12,
//         originalPrice: 300
//       },
//       {
//         title: `${query} - גרסה משופרת`,
//         partNumber: `ADV-${vehicleInfo?.year || '2020'}-002`,
//         price: 380,
//         image: vehicleImage,
//         rating: 4.7,
//         description: `גרסה משופרת של ${query} עם ביצועים טובים יותר`,
//         supplierName: 'חלקים מתקדמים',
//         condition: 'חדש',
//         warrantyMonths: 18,
//         originalPrice: 450
//       }
//     ];
//   }

//   /**
//    * קבלת תמונה של הרכב לתצוגה (פונקציה ציבורית)
//    */
//   static getVehicleImageForDisplay(vehicleInfo: any): string {
//     return this.getVehicleImage(vehicleInfo);
//   }

//   /**
//    * קבלת תמונה מתאימה לדגם הרכב
//    */
//   private static getVehicleImage(vehicleInfo?: any): string {
//     if (!vehicleInfo) {
//       return 'https://images.pexels.com/photos/3642618/pexels-photo-3642618.jpeg?auto=compress&cs=tinysrgb&w=400';
//     }

//     const manufacturer = vehicleInfo.manufacturer?.toLowerCase() || '';
//     const model = vehicleInfo.model?.toLowerCase() || '';
//     const year = vehicleInfo.year || 2020;

//     // מיפוי יצרנים לתמונות מ-Pexels
//     const vehicleImages: Record<string, string[]> = {
//       'טויוטה': [
//         'https://images.pexels.com/photos/3802510/pexels-photo-3802510.jpeg?auto=compress&cs=tinysrgb&w=400', // Toyota Corolla
//         'https://images.pexels.com/photos/1719648/pexels-photo-1719648.jpeg?auto=compress&cs=tinysrgb&w=400', // Toyota Camry
//         'https://images.pexels.com/photos/2365572/pexels-photo-2365572.jpeg?auto=compress&cs=tinysrgb&w=400'  // Toyota RAV4
//       ],
//       'הונדה': [
//         'https://images.pexels.com/photos/1592384/pexels-photo-1592384.jpeg?auto=compress&cs=tinysrgb&w=400', // Honda Civic
//         'https://images.pexels.com/photos/3729464/pexels-photo-3729464.jpeg?auto=compress&cs=tinysrgb&w=400', // Honda Accord
//         'https://images.pexels.com/photos/1545743/pexels-photo-1545743.jpeg?auto=compress&cs=tinysrgb&w=400'  // Honda CR-V
//       ],
//       'מזדה': [
//         'https://images.pexels.com/photos/1545743/pexels-photo-1545743.jpeg?auto=compress&cs=tinysrgb&w=400', // Mazda 3
//         'https://images.pexels.com/photos/2365572/pexels-photo-2365572.jpeg?auto=compress&cs=tinysrgb&w=400', // Mazda CX-5
//         'https://images.pexels.com/photos/3729464/pexels-photo-3729464.jpeg?auto=compress&cs=tinysrgb&w=400'  // Mazda 6
//       ],
//       'ניסאן': [
//         'https://images.pexels.com/photos/1719648/pexels-photo-1719648.jpeg?auto=compress&cs=tinysrgb&w=400', // Nissan Sentra
//         'https://images.pexels.com/photos/3802510/pexels-photo-3802510.jpeg?auto=compress&cs=tinysrgb&w=400', // Nissan Altima
//         'https://images.pexels.com/photos/1592384/pexels-photo-1592384.jpeg?auto=compress&cs=tinysrgb&w=400'  // Nissan Rogue
//       ],
//       'יונדאי': [
//         'https://images.pexels.com/photos/2365572/pexels-photo-2365572.jpeg?auto=compress&cs=tinysrgb&w=400', // Hyundai Elantra
//         'https://images.pexels.com/photos/3729464/pexels-photo-3729464.jpeg?auto=compress&cs=tinysrgb&w=400', // Hyundai Sonata
//         'https://images.pexels.com/photos/1545743/pexels-photo-1545743.jpeg?auto=compress&cs=tinysrgb&w=400'  // Hyundai Tucson
//       ],
//       'קיה': [
//         'https://images.pexels.com/photos/1592384/pexels-photo-1592384.jpeg?auto=compress&cs=tinysrgb&w=400', // Kia Forte
//         'https://images.pexels.com/photos/1719648/pexels-photo-1719648.jpeg?auto=compress&cs=tinysrgb&w=400', // Kia Optima
//         'https://images.pexels.com/photos/3802510/pexels-photo-3802510.jpeg?auto=compress&cs=tinysrgb&w=400'  // Kia Sportage
//       ],
//       'פולקסווגן': [
//         'https://images.pexels.com/photos/3729464/pexels-photo-3729464.jpeg?auto=compress&cs=tinysrgb&w=400', // VW Golf
//         'https://images.pexels.com/photos/2365572/pexels-photo-2365572.jpeg?auto=compress&cs=tinysrgb&w=400', // VW Passat
//         'https://images.pexels.com/photos/1545743/pexels-photo-1545743.jpeg?auto=compress&cs=tinysrgb&w=400'  // VW Tiguan
//       ],
//       'סקודה': [
//         'https://images.pexels.com/photos/1592384/pexels-photo-1592384.jpeg?auto=compress&cs=tinysrgb&w=400', // Skoda Octavia
//         'https://images.pexels.com/photos/1719648/pexels-photo-1719648.jpeg?auto=compress&cs=tinysrgb&w=400', // Skoda Superb
//         'https://images.pexels.com/photos/3802510/pexels-photo-3802510.jpeg?auto=compress&cs=tinysrgb&w=400'  // Skoda Kodiaq
//       ],
//       'סיאט': [
//         'https://images.pexels.com/photos/3729464/pexels-photo-3729464.jpeg?auto=compress&cs=tinysrgb&w=400', // Seat Leon
//         'https://images.pexels.com/photos/2365572/pexels-photo-2365572.jpeg?auto=compress&cs=tinysrgb&w=400', // Seat Ibiza
//         'https://images.pexels.com/photos/1545743/pexels-photo-1545743.jpeg?auto=compress&cs=tinysrgb&w=400'  // Seat Ateca
//       ],
//       'רנו': [
//         'https://images.pexels.com/photos/1592384/pexels-photo-1592384.jpeg?auto=compress&cs=tinysrgb&w=400', // Renault Clio
//         'https://images.pexels.com/photos/1719648/pexels-photo-1719648.jpeg?auto=compress&cs=tinysrgb&w=400', // Renault Megane
//         'https://images.pexels.com/photos/3802510/pexels-photo-3802510.jpeg?auto=compress&cs=tinysrgb&w=400'  // Renault Kadjar
//       ],
//       'פיג\'ו': [
//         'https://images.pexels.com/photos/3729464/pexels-photo-3729464.jpeg?auto=compress&cs=tinysrgb&w=400', // Peugeot 208
//         'https://images.pexels.com/photos/2365572/pexels-photo-2365572.jpeg?auto=compress&cs=tinysrgb&w=400', // Peugeot 308
//         'https://images.pexels.com/photos/1545743/pexels-photo-1545743.jpeg?auto=compress&cs=tinysrgb&w=400'  // Peugeot 3008
//       ]
//     };

//     // חיפוש תמונה לפי יצרן
//     const manufacturerImages = vehicleImages[manufacturer];
//     if (manufacturerImages) {
//       // בחירת תמונה לפי hash של הדגם (כדי שתמיד תהיה אותה תמונה לאותו דגם)
//       const modelHash = model.split('').reduce((a, b) => {
//         a = ((a << 5) - a) + b.charCodeAt(0);
//         return a & a;
//       }, 0);
//       const imageIndex = Math.abs(modelHash) % manufacturerImages.length;
//       return manufacturerImages[imageIndex];
//     }

//     // תמונה ברירת מחדל לרכבים לא מזוהים
//     const defaultImages = [
//       'https://images.pexels.com/photos/3642618/pexels-photo-3642618.jpeg?auto=compress&cs=tinysrgb&w=400',
//       'https://images.pexels.com/photos/1592384/pexels-photo-1592384.jpeg?auto=compress&cs=tinysrgb&w=400',
//       'https://images.pexels.com/photos/1719648/pexels-photo-1719648.jpeg?auto=compress&cs=tinysrgb&w=400',
//       'https://images.pexels.com/photos/3802510/pexels-photo-3802510.jpeg?auto=compress&cs=tinysrgb&w=400'
//     ];

//     return defaultImages[year % defaultImages.length];
//   }

//   private static adjustPriceForPlatform(basePrice: number, platformId: string): number {
//     const variations: Record<string, number> = {
//       'amazon': 1.1,      // Amazon - קצת יקר יותר
//       'halafim': 1.0,     // חלפים ישראל - מחיר בסיס
//       'autoplus': 1.15,   // אוטו פלוס - יקר יותר
//       'motonet': 1.05,    // מוטו נט - קצת יקר יותר
//     };

//     const multiplier = variations[platformId] || 1.0;
//     return Math.round(basePrice * multiplier * (0.9 + Math.random() * 0.2)); // Add some randomness
//   }

//   private static adjustRatingForPlatform(baseRating: number, platformId: string): number {
//     const variations: Record<string, number> = {
//       'amazon': 0.2,       // Amazon - דירוג גבוה
//       'halafim': 0.1,      // חלפים ישראל
//       'autoplus': 0.15,    // אוטו פלוס
//       'motonet': 0.0      // מוטו נט
//     };

//     const adjustment = variations[platformId] || 0;
//     return Math.max(3.0, Math.min(5.0, baseRating + adjustment + (Math.random() * 0.4 - 0.2)));
//   }

//   private static getDeliveryTimeForPlatform(platformId: string): string {
//     const deliveryTimes: Record<string, string[]> = {
//       'amazon': ['2-5 ימי עסקים', '1-3 ימי עסקים', '3-7 ימי עסקים'],
//       'halafim': ['משלוח מיידי', '24 שעות', '2-3 ימי עסקים'],
//       'autoplus': ['איסוף מהחנות', 'משלוח מיידי', '1-2 ימי עסקים'],
//       'motonet': ['משלוח מיידי', '24-48 שעות']
//     };

//     const options = deliveryTimes[platformId] || ['2-3 ימי עסקים'];
//     return options[Math.floor(Math.random() * options.length)];
//   }

//   private static getLocationForPlatform(platformId: string): string {
//     const locations: Record<string, string[]> = {
//       'amazon': ['ארה"ב', 'גרמניה', 'בריטניה'],
//       'halafim': ['תל אביב', 'חיפה', 'ירושלים'],
//       'autoplus': ['רמת גן', 'פתח תקווה', 'חולון'],
//       'motonet': ['הרצליה', 'רעננה', 'כפר סבא']
//     };

//     const options = locations[platformId] || ['תל אביב'];
//     return options[Math.floor(Math.random() * options.length)];
//   }

//   private static getSupplierForPlatform(platformName: string, baseName: string): string {
//     const platformSuppliers: Record<string, string[]> = {
//       'Amazon': ['Automotive Depot', 'Prime Auto Parts', 'Car Components Plus'],
//       'חלפים ישראל': ['חלפים מקצועיים', 'אוטו חלקים', 'רכב שירותים'],
//       'אוטו פלוס': ['אוטו פלוס סניף', 'חלקי רכב פלוס', 'שירותי רכב'],
//       'מוטו נט': ['מוטו נט ספקים', 'חלקי רכב דיגיטל', 'אוטו טק']
//     };

//     const suppliers = platformSuppliers[platformName] || [baseName];
//     return suppliers[Math.floor(Math.random() * suppliers.length)];
//   }

//   private static getPhoneForPlatform(platformId: string): string {
//     const phones: Record<string, string> = {
//       'amazon': '+1-206-266-1000',
//       'halafim': '03-1234567',
//       'autoplus': '03-2345678',
//       'motonet': '03-4567890'
//     };

//     return phones[platformId] || '03-1234567';
//   }

//   private static getAvailabilityForPlatform(platformId: string): string {
//     const availabilities: Record<string, string[]> = {
//       'amazon': ['זמין במלאי', 'משלוח מהיר', 'יגיע בעוד 2-5 ימים'],
//       'halafim': ['זמין במלאי', 'יגיע בעוד יום', 'זמין להזמנה'],
//       'autoplus': ['זמין במלאי', 'איסוף מהחנות', 'משלוח מיידי'],
//       'motonet': ['זמין במלאי', 'יגיע בעוד יום', 'במלאי מוגבל']
//     };

//     const options = availabilities[platformId] || ['זמין במלאי'];
//     return options[Math.floor(Math.random() * options.length)];
//   }

//   private static getStockStatusForPlatform(platformId: string): boolean {
//     const stockProbabilities: Record<string, number> = {
//       'amazon': 0.85,     // Amazon - זמינות טובה
//       'halafim': 0.7,     // חלפים ישראל
//       'autoplus': 0.8,    // אוטו פלוס
//       'motonet': 0.75     // מוטו נט
//     };

//     const probability = stockProbabilities[platformId] || 0.7;
//     return Math.random() < probability;
//   }

//   private static getDiscountForPlatform(platformId: string): number | undefined {
//     const discountProbabilities: Record<string, number> = {
//       'amazon': 0.4,      // Amazon - מעט הנחות
//       'halafim': 0.3,     // חלפים ישראל
//       'autoplus': 0.2,    // אוטו פלוס
//       'motonet': 0.35     // מוטו נט
//     };

//     const probability = discountProbabilities[platformId] || 0.3;
//     if (Math.random() < probability) {
//       return Math.floor(Math.random() * 30) + 5; // 5-35% discount
//     }
//     return undefined;
//   }

//   private static getConditionForPlatform(platformId: string): string {
//     // החזרת חלקים מקוריים בלבד
//     return 'חדש';
//   }

//   private static getWarrantyForPlatform(platformId: string): number {
//     const warranties: Record<string, number[]> = {
//       'amazon': [12, 18, 24],
//       'temu': [3, 6, 12]
//     };

//     const options = warranties[platformId] || [12];
//     return options[Math.floor(Math.random() * options.length)];
//   }
// }