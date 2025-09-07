// src/services/amazon/helpers.ts
import { translateHebrewAutoPart } from '../../i18n/autoParts.he-en';

/** Mapea nombres de fabricantes en hebreo -> inglés */
const HE_MANUFACTURER_TO_EN: Record<string, string> = {
  'אלפא רומיאו': 'ALFA ROMEO',
  'טויוטה': 'TOYOTA',
  'הונדה': 'HONDA',
  'יונדאי': 'HYUNDAI',
  'קיה': 'KIA',
  'פולקסווגן': 'VOLKSWAGEN',
  'מזדה': 'MAZDA',
  'ניסאן': 'NISSAN',
  'מרצדס': 'MERCEDES',
  'במוו': 'BMW',
  'אאודי': 'AUDI',
  'סקודה': 'SKODA',
  'פיג\'ו': 'PEUGEOT',
  'פיג׳ו': 'PEUGEOT',
  // agregá acá los que necesites
};

/** Quita caracteres hebreos y normaliza espacios */
function stripHebrew(value?: string): string {
  if (!value) return '';
  // remove Hebrew range
  const noHebrew = value.replace(/[\u0590-\u05FF]/g, '');
  return noHebrew.replace(/\s+/g, ' ').trim();
}

/** Normaliza token a ASCII visible (opcional) */
function toAsciiVisible(s: string): string {
  return s.replace(/[^\x20-\x7E]/g, '').trim();
}

/** Devuelve el fabricante en inglés si viene en hebreo; si ya está en EN lo deja */
export function normalizeManufacturer(manufacturer?: string): string {
  if (!manufacturer) return '';
  const trimmed = manufacturer.trim();
  const mapped = HE_MANUFACTURER_TO_EN[trimmed];
  if (mapped) return mapped;                        // mapeo explícito
  // si no hay mapeo, al menos quitamos hebreo
  const cleaned = stripHebrew(trimmed);
  return cleaned ? cleaned.toUpperCase() : trimmed.toUpperCase();
}

/** Traduce el nombre del repuesto. Si no hay traducción, elimina hebreo y fuerza minúsculas. */
export function normalizePartName(partName: string): string {
  const translated = translateHebrewAutoPart(partName) || partName;
  const cleaned = stripHebrew(translated);
  // Amazon rankea mejor en minúsculas para términos comunes (brakes, filter…)
  return cleaned.toLowerCase();
}

/** Construye el query 100% en inglés para Amazon */
export function buildEnglishAmazonQuery(partName: string, vehicleInfo?: any): string {
  const tokens: string[] = [];

  // fabricante / modelo / submodelo / código motor / año
  if (vehicleInfo?.manufacturer) tokens.push(normalizeManufacturer(vehicleInfo.manufacturer));
  if (vehicleInfo?.model)        tokens.push(stripHebrew(vehicleInfo.model));       // 159, Civic, etc.
  if (vehicleInfo?.sub_model)    tokens.push(stripHebrew(vehicleInfo.sub_model));   // 939A5000, etc.
  if (vehicleInfo?.year)         tokens.push(String(vehicleInfo.year));

  // repuesto traducido
  tokens.push(normalizePartName(partName));

  // limpiar tokens (sin hebreo y visibles)
  const cleaned = tokens
    .map(t => toAsciiVisible(stripHebrew(t)))
    .filter(Boolean);

  // si no tenemos fabricante (caso genérico), agregamos keywords de ayuda
  if (!vehicleInfo?.manufacturer) {
    cleaned.push('car part', 'automotive');
  }

  return cleaned.join(' ').trim();
}
