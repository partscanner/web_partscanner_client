import { datastoreSearch } from './client';
import { GovernmentApiResponse, GovVehicleRecord, VehicleInfo } from './types';
import { formatLicenseNumber, isValidIsraeliLicenseNumber, normalizeLicenseNumber, toVehicleInfo } from './mappers';

export class VehicleApiService {
  /**
   * Recurso de "רכב פרטי" (vehículos privados).
   * Podés cambiarlo por un env si querés parametrizarlo.
   */
  private static readonly RESOURCE_ID = '053cea08-09bc-40ec-8f7a-156f0677aff3';

  /**
   * Busca un vehículo por número de patente.
   * - Primero intenta `filters: { mispar_rechev: <clean> }` (match exacto, más preciso).
   * - Si no encuentra, cae a `q` (búsqueda de texto).
   */
  static async searchVehicleByLicense(licenseNumber: string): Promise<VehicleInfo | null> {
    try {
      const clean = normalizeLicenseNumber(licenseNumber);

      if (!isValidIsraeliLicenseNumber(clean)) {
        console.warn('Invalid Israeli license number:', licenseNumber);
        return null;
      }

      // 1) Búsqueda exacta con filters
      let data: GovernmentApiResponse<GovVehicleRecord> = await datastoreSearch({
        resource_id: this.RESOURCE_ID,
        limit: 1,
        filters: { mispar_rechev: clean },
      });

      // 2) Fallback a búsqueda por texto si no hubo records
      if (!data?.success || !data.result?.records?.length) {
        data = await datastoreSearch({
          resource_id: this.RESOURCE_ID,
          q: clean,
          limit: 1,
        });
      }

      if (!data?.success || !data.result?.records?.length) {
        return null;
      }

      const record = data.result.records[0];
      return toVehicleInfo(record, licenseNumber);
    } catch (error) {
      console.error('Error fetching vehicle data from government API:', error);
      return null;
    }
  }

  /**
   * Búsqueda avanzada usando filtros (cuando se puede) y/o `q` como refuerzo.
   * - manufacturer, model, fuelType se envían en `q` (texto libre) por simplicidad,
   *   ya que en CKAN la calidad de columnas puede variar por dataset.
   * - Si querés exactitud total, podemos construir `filters` para
   *   `tozeret_nm`, `kinuy_mishari`, `sug_delek_nm`, etc.
   */
  static async searchVehiclesAdvanced(filters: {
    manufacturer?: string;
    model?: string;
    year?: number;
    fuelType?: string;
    limit?: number;
  }): Promise<VehicleInfo[]> {
    try {
      const limit = filters.limit ?? 10;

      // Armamos `q` textual con lo que tengamos
      const qParts: string[] = [];
      if (filters.manufacturer) qParts.push(filters.manufacturer);
      if (filters.model) qParts.push(filters.model);
      if (typeof filters.year === 'number') qParts.push(String(filters.year));
      if (filters.fuelType) qParts.push(filters.fuelType);
      const q = qParts.join(' ').trim() || undefined;

      const data: GovernmentApiResponse<GovVehicleRecord> = await datastoreSearch({
        resource_id: this.RESOURCE_ID,
        limit,
        q,
      });

      if (!data.success || !data.result?.records) {
        return [];
      }

      return data.result.records.map((rec) => toVehicleInfo(rec, rec.mispar_rechev));
    } catch (error) {
      console.error('Error fetching vehicles data from government API:', error);
      return [];
    }
  }

  /**
   * Validación básica del número de patente (expuesta para UI).
   */
  static validateIsraeliLicenseNumber(licenseNumber: string): boolean {
    return isValidIsraeliLicenseNumber(licenseNumber);
  }

  /**
   * Formateo para display (expuesta para UI).
   */
  static formatLicenseNumber(licenseNumber: string): string {
    return formatLicenseNumber(licenseNumber);
  }
}
