// Tipos compartidos del buscador multi-plataforma

export interface PlatformSearchResult {
  id: string;
  title: string;
  partNumber: string;
  price: number;
  platform: string;               // Nombre visible de la plataforma (ej: "Amazon")
  image: string;
  additionalImages?: string[];    // תמונות נוספות מחיפוש Google
  rating: number;
  availability: string;
  description: string;
  supplierName: string;
  supplierPhone: string;
  condition: string;
  warrantyMonths: number;
  deliveryTime: string;
  location: string;
  inStock: boolean;
  originalPrice?: number;
  discount?: number;
  url: string;
  additionalInfo?: Record<string, unknown>; // ← agregado para info OEM u otros metadatos
}

export interface Platform {
  id: string;           // ej: "amazon"
  name: string;         // ej: "Amazon"
  logo: string;         // emoji/short
  description: string;
  baseUrl: string;
  isActive: boolean;
  searchDelay: number;  // simular tiempos distintos
}
