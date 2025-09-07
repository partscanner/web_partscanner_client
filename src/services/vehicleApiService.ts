export * from './vehicle/service';

// export interface VehicleInfo {
//   license_number: string;
//   manufacturer: string;
//   model: string;
//   sub_model?: string;
//   year: number;
//   chassis_number?: string;
//   engine_volume?: string;
//   fuel_type?: string;
//   color?: string;
//   test_date?: string;
//   ownership_date?: string;
// }

// export interface GovernmentApiResponse {
//   success: boolean;
//   result?: {
//     records: Array<{
//       mispar_rechev: string;
//       tozeret_nm: string;
//       kinuy_mishari: string;
//       degem_manoa?: string;
//       shnat_yitzur: number;
//       mispar_shilda?: string;
//       nefach_manoa?: string;
//       sug_delek_nm?: string;
//       tzeva_rechev?: string;
//       tokef_dt?: string;
//       mivchan_acharon_dt?: string;
//     }>;
//     total: number;
//   };
//   error?: {
//     message: string;
//   };
// }

// export class VehicleApiService {
//   private static readonly API_BASE_URL = '/api/3/action/datastore_search';
//   private static readonly RESOURCE_ID = '053cea08-09bc-40ec-8f7a-156f0677aff3'; // מזהה המשאב של רכבים פרטיים
  
//   /**
//    * חיפוש פרטי רכב לפי מספר רכב
//    */
//   static async searchVehicleByLicense(licenseNumber: string): Promise<VehicleInfo | null> {
//     try {
//       // ניקוי מספר הרכב - הסרת מקפים ורווחים
//       const cleanLicenseNumber = licenseNumber.replace(/[-\s]/g, '');
      
//       // בניית URL לחיפוש
//       const searchParams = new URLSearchParams({
//         resource_id: this.RESOURCE_ID,
//         q: cleanLicenseNumber,
//         limit: '1'
//       });

//       const response = await fetch(`${this.API_BASE_URL}?${searchParams}`, {
//         method: 'GET',
//         headers: {
//           'Accept': 'application/json',
//           'Content-Type': 'application/json',
//           'Access-Control-Allow-Origin': '*'
//         }
//       });

//       if (!response.ok) {
//         throw new Error(`HTTP error! status: ${response.status}`);
//       }

//       const data: GovernmentApiResponse = await response.json();

//       if (!data.success || !data.result?.records || data.result.records.length === 0) {
//         return null;
//       }

//       const record = data.result.records[0];
      
//       // המרת הנתונים לפורמט שלנו
//       const vehicleInfo: VehicleInfo = {
//         license_number: licenseNumber,
//         manufacturer: record.tozeret_nm || 'לא ידוע',
//         model: record.kinuy_mishari || 'לא ידוע',
//         sub_model: record.degem_manoa,
//         year: record.shnat_yitzur || 0,
//         chassis_number: record.mispar_shilda,
//         engine_volume: record.nefach_manoa,
//         fuel_type: record.sug_delek_nm,
//         color: record.tzeva_rechev,
//         test_date: record.mivchan_acharon_dt,
//         ownership_date: record.tokef_dt
//       };

//       return vehicleInfo;
//     } catch (error) {
//       console.error('Error fetching vehicle data from government API:', error);
//       return null;
//     }
//   }

//   /**
//    * חיפוש מתקדם עם פילטרים נוספים
//    */
//   static async searchVehiclesAdvanced(filters: {
//     manufacturer?: string;
//     model?: string;
//     year?: number;
//     fuelType?: string;
//     limit?: number;
//   }): Promise<VehicleInfo[]> {
//     try {
//       const searchParams = new URLSearchParams({
//         resource_id: this.RESOURCE_ID,
//         limit: (filters.limit || 10).toString()
//       });

//       // הוספת פילטרים
//       let queryString = '';
      
//       if (filters.manufacturer) {
//         queryString += filters.manufacturer + ' ';
//       }
      
//       if (filters.model) {
//         queryString += filters.model + ' ';
//       }
      
//       if (filters.year) {
//         queryString += filters.year.toString() + ' ';
//       }
      
//       if (filters.fuelType) {
//         queryString += filters.fuelType + ' ';
//       }

//       if (queryString.trim()) {
//         searchParams.append('q', queryString.trim());
//       }

//       const response = await fetch(`https://data.gov.il/api/3/action/datastore_search?${searchParams}`, {
//         method: 'GET',
//         headers: {
//           'Accept': 'application/json',
//           'Content-Type': 'application/json',
//           'Access-Control-Allow-Origin': '*'
//         }
//       });

//       if (!response.ok) {
//         throw new Error(`HTTP error! status: ${response.status}`);
//       }

//       const data: GovernmentApiResponse = await response.json();

//       if (!data.success || !data.result?.records) {
//         return [];
//       }

//       return data.result.records.map(record => ({
//         license_number: record.mispar_rechev,
//         manufacturer: record.tozeret_nm || 'לא ידוע',
//         model: record.kinuy_mishari || 'לא ידוע',
//         sub_model: record.degem_manoa,
//         year: record.shnat_yitzur || 0,
//         chassis_number: record.mispar_shilda,
//         engine_volume: record.nefach_manoa,
//         fuel_type: record.sug_delek_nm,
//         color: record.tzeva_rechev,
//         test_date: record.mivchan_acharon_dt,
//         ownership_date: record.tokef_dt
//       }));
//     } catch (error) {
//       console.error('Error fetching vehicles data from government API:', error);
//       return [];
//     }
//   }

//   /**
//    * בדיקת תקינות מספר רכב ישראלי
//    */
//   static validateIsraeliLicenseNumber(licenseNumber: string): boolean {
//     // הסרת מקפים ורווחים
//     const clean = licenseNumber.replace(/[-\s]/g, '');
    
//     // בדיקת אורך (7-8 ספרות)
//     if (clean.length < 7 || clean.length > 8) {
//       return false;
//     }
    
//     // בדיקה שכל התווים הם ספרות
//     return /^\d+$/.test(clean);
//   }

//   /**
//    * פורמט מספר רכב לתצוגה
//    */
//   static formatLicenseNumber(licenseNumber: string): string {
//     const clean = licenseNumber.replace(/[-\s]/g, '');
    
//     if (clean.length === 7) {
//       // פורמט ישן: XXX-XX-XX
//       return `${clean.slice(0, 3)}-${clean.slice(3, 5)}-${clean.slice(5, 7)}`;
//     } else if (clean.length === 8) {
//       // פורמט חדש: XXX-XX-XXX
//       return `${clean.slice(0, 3)}-${clean.slice(3, 5)}-${clean.slice(5, 8)}`;
//     }
    
//     return licenseNumber;
//   }
// }