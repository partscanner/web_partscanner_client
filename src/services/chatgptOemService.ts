
// // Compat/shim para mantener la API pública original:
// // - export { setChatGPTDebugLogger }
// // - export class ChatGPTOEMService { findOEMPartNumber, findOEMWithRetry, validateOEMPartNumber }

// import { ChatGPTOEMService as CoreService } from './oem/service';
// export { setChatGPTDebugLogger } from './oem/client';
// export type { OEMSearchResult } from './oem/types';

// export class ChatGPTOEMService {
//   /**
//    * חיפוש מק"ט OEM באמצעות השרת החיצוני
//    */
//   static findOEMPartNumber(vehicleInfo: any, partDescription: string) {
//     return CoreService.findOEMPartNumber(vehicleInfo, partDescription);
//   }

//   /**
//    * חיפוש מק"ט עם מספר ניסיונות (backoff)
//    */
//   static findOEMWithRetry(
//     vehicleInfo: any,
//     partDescription: string,
//     maxRetries = 2,
//     baseDelayMs = 800
//   ) {
//     return CoreService.findOEMWithRetry(
//       vehicleInfo,
//       partDescription,
//       maxRetries,
//       baseDelayMs
//     );
//   }

//   /**
//    * בדיקת תקינות מק"ט
//    */
//   static validateOEMPartNumber(partNumber: string) {
//     return CoreService.validateOEMPartNumber(partNumber);
//   }
// }
