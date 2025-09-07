export * from './image-search';

// // Google Custom Search API service for finding part images
// export interface ImageSearchResult {
//   title: string;
//   link: string;
//   displayLink: string;
//   snippet: string;
//   htmlTitle: string;
//   htmlSnippet: string;
//   mime: string;
//   fileFormat: string;
//   image: {
//     contextLink: string;
//     height: number;
//     width: number;
//     byteSize: number;
//     thumbnailLink: string;
//     thumbnailHeight: number;
//     thumbnailWidth: number;
//   };
// }

// export interface GoogleSearchResponse {
//   kind: string;
//   url: {
//     type: string;
//     template: string;
//   };
//   queries: {
//     request: Array<{
//       title: string;
//       totalResults: string;
//       searchTerms: string;
//       count: number;
//       startIndex: number;
//       inputEncoding: string;
//       outputEncoding: string;
//       safe: string;
//       cx: string;
//       searchType: string;
//     }>;
//   };
//   context: {
//     title: string;
//   };
//   searchInformation: {
//     searchTime: number;
//     formattedSearchTime: string;
//     totalResults: string;
//     formattedTotalResults: string;
//   };
//   items?: ImageSearchResult[];
// }

// export class ImageSearchService {
//   private static readonly GOOGLE_API_KEY = 'AIzaSyBVWbM4_nMfohfzQeigtgQdXBI-qVW-TQs'; // Replace with your actual API key
//   private static readonly SEARCH_ENGINE_ID = '460e08712d57e44aa';
//   private static readonly API_BASE_URL = 'https://www.googleapis.com/customsearch/v1';

//   /**
//    * חיפוש תמונות לחלק רכב ספציפי
//    */
//   static async searchPartImages(
//     partName: string,
//     vehicleInfo?: any,
//     maxResults: number = 5
//   ): Promise<ImageSearchResult[]> {
//     try {
//       // בניית מחרוזת חיפוש משופרת
//       const searchQuery = this.buildImageSearchQuery(partName, vehicleInfo);
      
//       const searchParams = new URLSearchParams({
//         key: this.GOOGLE_API_KEY,
//         cx: this.SEARCH_ENGINE_ID,
//         q: searchQuery,
//         searchType: 'image',
//         num: maxResults.toString(),
//         safe: 'active',
//         imgType: 'photo',
//         imgSize: 'medium',
//         fileType: 'jpg,png,jpeg',
//         rights: 'cc_publicdomain,cc_attribute,cc_sharealike,cc_noncommercial,cc_nonderived'
//       });

//       const response = await fetch(`${this.API_BASE_URL}?${searchParams}`);
      
//       if (!response.ok) {
//         throw new Error(`Google API error: ${response.status}`);
//       }

//       const data: GoogleSearchResponse = await response.json();
      
//       return data.items || [];
//     } catch (error) {
//       console.error('Error searching for part images:', error);
//       return [];
//     }
//   }

//   /**
//    * חיפוש תמונות מרובות לרשימת חלקים
//    */
//   static async searchMultiplePartImages(
//     parts: Array<{ name: string; vehicleInfo?: any }>,
//     maxResultsPerPart: number = 3
//   ): Promise<Map<string, ImageSearchResult[]>> {
//     const results = new Map<string, ImageSearchResult[]>();
    
//     // חיפוש במקביל עם הגבלת קצב
//     const searchPromises = parts.map(async (part, index) => {
//       // הוספת עיכוב קטן בין בקשות כדי לא לעבור על הגבלות API
//       await new Promise(resolve => setTimeout(resolve, index * 200));
      
//       try {
//         const images = await this.searchPartImages(
//           part.name,
//           part.vehicleInfo,
//           maxResultsPerPart
//         );
//         results.set(part.name, images);
//       } catch (error) {
//         console.error(`Error searching images for ${part.name}:`, error);
//         results.set(part.name, []);
//       }
//     });

//     await Promise.all(searchPromises);
//     return results;
//   }

//   /**
//    * בניית מחרוזת חיפוש מותאמת לתמונות חלקי רכב
//    */
//   private static buildImageSearchQuery(partName: string, vehicleInfo?: any): string {
//     const queryParts = [partName];
    
//     // הוספת פרטי הרכב לחיפוש מדויק יותר
//     if (vehicleInfo) {
//       if (vehicleInfo.manufacturer) {
//         queryParts.push(vehicleInfo.manufacturer);
//       }
//       if (vehicleInfo.model) {
//         queryParts.push(vehicleInfo.model);
//       }
//       if (vehicleInfo.year) {
//         queryParts.push(vehicleInfo.year.toString());
//       }
//     }
    
//     // הוספת מילות מפתח לחיפוש חלקי רכב
//     queryParts.push('car part', 'automotive');
    
//     return queryParts.join(' ');
//   }

//   /**
//    * סינון תמונות לפי איכות ורלוונטיות
//    */
//   static filterQualityImages(images: ImageSearchResult[]): ImageSearchResult[] {
//     return images.filter(image => {
//       // סינון לפי גודל מינימלי
//       const minWidth = 200;
//       const minHeight = 200;
      
//       if (image.image.width < minWidth || image.image.height < minHeight) {
//         return false;
//       }
      
//       // סינון לפי פורמט קובץ
//       const allowedFormats = ['jpg', 'jpeg', 'png'];
//       if (!allowedFormats.includes(image.fileFormat?.toLowerCase())) {
//         return false;
//       }
      
//       // סינון לפי גודל קובץ (לא גדול מדי)
//       const maxFileSize = 5 * 1024 * 1024; // 5MB
//       if (image.image.byteSize > maxFileSize) {
//         return false;
//       }
      
//       return true;
//     });
//   }

//   /**
//    * קבלת תמונה הטובה ביותר מתוך רשימה
//    */
//   static getBestImage(images: ImageSearchResult[]): ImageSearchResult | null {
//     if (images.length === 0) return null;
    
//     const filteredImages = this.filterQualityImages(images);
//     if (filteredImages.length === 0) return images[0]; // fallback to first image
    
//     // מיון לפי איכות (גודל ויחס גובה-רוחב)
//     const sortedImages = filteredImages.sort((a, b) => {
//       const aScore = this.calculateImageScore(a);
//       const bScore = this.calculateImageScore(b);
//       return bScore - aScore;
//     });
    
//     return sortedImages[0];
//   }

//   /**
//    * חישוב ציון איכות לתמונה
//    */
//   private static calculateImageScore(image: ImageSearchResult): number {
//     let score = 0;
    
//     // ציון לפי גודל (תמונות בינוניות מקבלות ציון גבוה יותר)
//     const area = image.image.width * image.image.height;
//     const idealArea = 400 * 300; // 400x300 pixels
//     const areaDiff = Math.abs(area - idealArea);
//     score += Math.max(0, 100 - (areaDiff / idealArea) * 100);
    
//     // ציון לפי יחס גובה-רוחב (מעדיפים יחס סביר)
//     const aspectRatio = image.image.width / image.image.height;
//     const idealRatio = 4/3; // 4:3 aspect ratio
//     const ratioDiff = Math.abs(aspectRatio - idealRatio);
//     score += Math.max(0, 50 - ratioDiff * 25);
    
//     // ציון לפי רלוונטיות הכותרת
//     const title = image.title.toLowerCase();
//     if (title.includes('car') || title.includes('auto')) score += 20;
//     if (title.includes('part') || title.includes('component')) score += 15;
    
//     return score;
//   }

//   /**
//    * יצירת URL לתמונה עם פרוקסי (אם נדרש)
//    */
//   static getProxiedImageUrl(imageUrl: string): string {
//     // אם התמונה מגיעה מדומיין חיצוני, ניתן להשתמש בפרוקסי
//     try {
//       const url = new URL(imageUrl);
//       // בדיקה אם הדומיין מאפשר CORS
//       const corsEnabledDomains = [
//         'images.unsplash.com',
//         'images.pexels.com',
//         'cdn.pixabay.com'
//       ];
      
//       if (corsEnabledDomains.some(domain => url.hostname.includes(domain))) {
//         return imageUrl;
//       }
      
//       // עבור דומיינים אחרים, נשתמש בפרוקסי
//       return `/api/proxy-image?url=${encodeURIComponent(imageUrl)}`;
//     } catch {
//       return imageUrl;
//     }
//   }

//   /**
//    * בדיקת זמינות תמונה
//    */
//   static async checkImageAvailability(imageUrl: string): Promise<boolean> {
//     try {
//       const response = await fetch(imageUrl, { method: 'HEAD' });
//       return response.ok;
//     } catch {
//       return false;
//     }
//   }
// }