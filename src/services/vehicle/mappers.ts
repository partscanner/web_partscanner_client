import { GovVehicleRecord, VehicleInfo } from './types';

export function toVehicleInfo(record: GovVehicleRecord, licenseNumberFallback: string): VehicleInfo {
  return {
    license_number: licenseNumberFallback,
    manufacturer: record.tozeret_nm || 'לא ידוע',
    model: record.kinuy_mishari || 'לא ידוע',
    sub_model: record.degem_manoa,
    year: record.shnat_yitzur || 0,
    chassis_number: record.misgeret, // VIN comes from misgeret field
    engine_volume: record.degem_manoa, // Engine comes from degem_manoa field
    fuel_type: record.sug_delek_nm,
    color: record.tzeva_rechev,
    test_date: record.mivchan_acharon_dt,
    ownership_date: record.tokef_dt,
  };
}

/**
 * Normaliza un número de patente israelí (remueve guiones/espacios).
 */
export function normalizeLicenseNumber(raw: string): string {
  return (raw || '').replace(/[-\s]/g, '');
}

/**
 * Valida un número de patente israelí (validación básica por longitud y dígitos).
 * Si querés, luego podemos agregar el checksum oficial.
 */
export function isValidIsraeliLicenseNumber(raw: string): boolean {
  const clean = normalizeLicenseNumber(raw);
  if (clean.length < 7 || clean.length > 8) return false;
  return /^\d+$/.test(clean);
}

/**
 * Formatea para display (XXX-XX-XX o XXX-XX-XXX).
 */
export function formatLicenseNumber(raw: string): string {
  const clean = normalizeLicenseNumber(raw);
  if (clean.length === 7) {
    return `${clean.slice(0, 3)}-${clean.slice(3, 5)}-${clean.slice(5, 7)}`;
  }
  if (clean.length === 8) {
    return `${clean.slice(0, 3)}-${clean.slice(3, 5)}-${clean.slice(5, 8)}`;
  }
  return raw;
}
