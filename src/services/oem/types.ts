// // Tipos compartidos para el servicio OEM

// /** Resultado final que exponemos a la app */
// export interface OEMSearchResult {
//   partNumber: string;
//   description: string;
//   manufacturer: string;
//   confidence: number;
//   additionalInfo?: string;
// }

// /** Respuesta esperada (flexible) del servidor OEM */
// export interface OEMServerResponse {
//   partNumber?: string;
//   translated?: string;
//   cleanSearch?: string;
//   text?: string;       // fallback si el servidor devuelve texto libre
//   error?: string;
// }
export interface OEMSearchResult {
  partNumber: string | null;   // OEM confirmado o null
  cleanSearch: string;         // término limpio para Amazon/eBay/Temu
  translated: string;          // traducción al inglés si aplica
  confidence: "high" | "medium" | "low";
}
