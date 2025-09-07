import { OEMSearchResult, OEMServerResponse } from './types';
import { OEMClient } from './client';

export class ChatGPTOEMService {
  /**
   * Construye una query de búsqueda detallada con datos del vehículo
   */
  private static buildSearchQuery(vehicleInfo: any, partDescription: string): string {
    const v = vehicleInfo ?? {};
    const vehicleParts = [v.manufacturer, v.model, v.sub_model, v.year?.toString()]
      .filter(Boolean)
      .join(' ');
    return vehicleParts ? `${vehicleParts} ${partDescription}` : partDescription;
  }

  /**
   * Extrae un OEM desde texto libre
   */
  private static extractPartNumberFromText(text: string): string | null {
    const patterns: RegExp[] = [
      /\bOEM[:\s-]*([A-Z0-9\-_.]{5,24})\b/gi,
      /\bPART[:\s-]*([A-Z0-9\-_.]{5,24})\b/gi,
      /\b[A-Z]{2,4}[-_.]?\d{3,10}\b/g,
      /\b\d{3,10}[-_.]?[A-Z0-9]{2,6}\b/g,
      /\b[A-Z0-9]{6,20}\b/g,
    ];
    for (const re of patterns) {
      const m = re.exec(text);
      if (m) {
        const candidate = (m[1] || m[0]).trim();
        if (this.validateOEMPartNumber(candidate)) return candidate;
      }
    }
    return null;
  }

  /**
   * Llama al cliente OEM y devuelve un resultado normalizado
   */
  static async findOEMPartNumber(
    vehicleInfo: any,
    partDescription: string
  ): Promise<OEMSearchResult | null> {
    const userQuery = this.buildSearchQuery(vehicleInfo, partDescription);
    const data: OEMServerResponse | null = await OEMClient.postQuery(userQuery);

    if (!data) return null;

    const partNumber =
      data.partNumber?.trim() ||
      (data.text ? this.extractPartNumberFromText(data.text) : undefined);

    if (!partNumber && !data.translated && !data.cleanSearch) return null;

    return {
      partNumber: partNumber || 'לא נמצא',
      description: partDescription,
      manufacturer: vehicleInfo?.manufacturer || '',
      confidence: partNumber ? 85 : 50,
      additionalInfo:
        `תרגום: ${data.translated || userQuery}` +
        (data.cleanSearch ? `, חיפוש נקי: ${data.cleanSearch}` : ''),
    };
  }

  /**
   * Con reintentos y backoff
   */
  static async findOEMWithRetry(
    vehicleInfo: any,
    partDescription: string,
    maxRetries: number = 2,
    baseDelayMs: number = 800
  ): Promise<OEMSearchResult | null> {
    let attempt = 0;
    while (attempt < maxRetries) {
      attempt++;
      const result = await this.findOEMPartNumber(vehicleInfo, partDescription);
      if (result?.partNumber && result.confidence > 50) return result;
      if (attempt < maxRetries) {
        const delay = baseDelayMs * Math.pow(2, attempt - 1);
        await new Promise((r) => setTimeout(r, delay));
      }
    }
    return null;
  }

  /**
   * Valida un partNumber OEM básico
   */
  static validateOEMPartNumber(partNumber: string): boolean {
    if (!partNumber || partNumber.length < 4) return false;
    const hasNumbers = /\d/.test(partNumber);
    const hasLetters = /[A-Za-z]/.test(partNumber);
    const validLength = partNumber.length >= 4 && partNumber.length <= 30;
    const validCharacters = /^[A-Za-z0-9._\-]+$/.test(partNumber);
    return validLength && validCharacters && (hasNumbers || hasLetters);
  }
}
