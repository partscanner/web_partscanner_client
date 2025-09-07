import type { ImageSearchResult, PartImageQuery } from './types';
import { GoogleCSEClient } from './client';

// Utilidades internas puras (pueden separarse si querés)
const MIN_W = 200;
const MIN_H = 200;
const ALLOWED_FORMATS = ['jpg', 'jpeg', 'png'];
const MAX_BYTES = 5 * 1024 * 1024; // 5MB

export class ImageSearchService {
  /**
   * Construye una query “rica” para piezas de auto
   */
  private static buildImageSearchQuery(partName: string, vehicleInfo?: any): string {
    const parts: string[] = [partName];
    if (vehicleInfo) {
      if (vehicleInfo.manufacturer) parts.push(vehicleInfo.manufacturer);
      if (vehicleInfo.model)        parts.push(vehicleInfo.model);
      if (vehicleInfo.year)         parts.push(String(vehicleInfo.year));
    }
    // Keywords que afinan a repuestos
    parts.push('car part', 'automotive');
    return parts.join(' ');
  }

  /**
   * Búsqueda principal
   */
  static async searchPartImages(
    partName: string,
    vehicleInfo?: any,
    maxResults: number = 5
  ): Promise<ImageSearchResult[]> {
    try {
      const q = this.buildImageSearchQuery(partName, vehicleInfo);

      const res = await GoogleCSEClient.searchImages({
        q,
        num: maxResults,
        safe: 'active',
        imgType: 'photo',
        imgSize: 'medium', // balancea calidad y peso
        // Nota: CSE acepta 'rights', pero no siempre filtra perfecto.
        rights: 'cc_publicdomain,cc_attribute,cc_sharealike,cc_noncommercial,cc_nonderived',
        fileTypeList: ['jpg'], // preferimos jpg; si querés, podés probar png en reintentos
      });

      return res.items ?? [];
    } catch (err) {
      console.error('Error searching for part images:', err);
      return [];
    }
  }

  /**
   * Búsqueda múltiple con pequeño throttle para evitar cuotas
   */
  static async searchMultiplePartImages(
    parts: PartImageQuery[],
    maxResultsPerPart: number = 3,
    delayMsPerItem: number = 180
  ): Promise<Map<string, ImageSearchResult[]>> {
    const out = new Map<string, ImageSearchResult[]>();

    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      // Throttle simple
      if (i > 0 && delayMsPerItem > 0) {
        // eslint-disable-next-line no-await-in-loop
        await new Promise((r) => setTimeout(r, delayMsPerItem));
      }
      try {
        // eslint-disable-next-line no-await-in-loop
        const imgs = await this.searchPartImages(p.name, p.vehicleInfo, maxResultsPerPart);
        out.set(p.name, imgs);
      } catch (e) {
        console.error(`Error searching images for ${p.name}:`, e);
        out.set(p.name, []);
      }
    }

    return out;
  }

  /**
   * Filtro de calidad / relevancia
   */
  static filterQualityImages(images: ImageSearchResult[]): ImageSearchResult[] {
    return images.filter((img) => {
      const { width = 0, height = 0, byteSize = 0 } = img.image || ({} as any);

      if (width < MIN_W || height < MIN_H) return false;

      const fmt = img.fileFormat?.toLowerCase() || '';
      if (fmt && !ALLOWED_FORMATS.includes(fmt)) return false;

      // Algunas respuestas no traen byteSize. Si existe y excede, filtramos.
      if (byteSize && byteSize > MAX_BYTES) return false;

      return true;
    });
  }

  /**
   * Elige la “mejor” imagen
   */
  static getBestImage(images: ImageSearchResult[]): ImageSearchResult | null {
    if (!images.length) return null;
    const filtered = this.filterQualityImages(images);
    if (!filtered.length) return images[0];

    const sorted = filtered.sort((a, b) => this.calculateImageScore(b) - this.calculateImageScore(a));
    return sorted[0] ?? filtered[0];
  }

  /**
   * Scoring simple por tamaño, proporción y título
   */
  private static calculateImageScore(image: ImageSearchResult): number {
    let score = 0;
    const { width = 0, height = 0 } = image.image || ({} as any);

    // Tamaño ideal ~ 400x300
    const area = width * height;
    const ideal = 400 * 300;
    const areaDiffPct = ideal ? Math.abs(area - ideal) / ideal : 1;
    score += Math.max(0, 100 - areaDiffPct * 100);

    // Proporción ideal ~ 4:3
    const ratio = height ? width / height : 0;
    const idealRatio = 4 / 3;
    const ratioDiff = Math.abs(ratio - idealRatio);
    score += Math.max(0, 50 - ratioDiff * 25);

    // Título relevante
    const t = (image.title || '').toLowerCase();
    if (t.includes('car') || t.includes('auto')) score += 20;
    if (t.includes('part') || t.includes('component')) score += 15;

    return score;
  }

  /**
   * Devuelve una URL proxificada si lo necesitás (CORS)
   */
  static getProxiedImageUrl(imageUrl: string): string {
    try {
      const u = new URL(imageUrl);
      const corsOk = ['images.unsplash.com', 'images.pexels.com', 'cdn.pixabay.com'];
      if (corsOk.some((d) => u.hostname.includes(d))) return imageUrl;
      return `/api/proxy-image?url=${encodeURIComponent(imageUrl)}`;
    } catch {
      return imageUrl;
    }
  }

  /**
   * HEAD para comprobar disponibilidad
   */
  static async checkImageAvailability(imageUrl: string): Promise<boolean> {
    try {
      const resp = await fetch(imageUrl, { method: 'HEAD' });
      return resp.ok;
    } catch {
      return false;
    }
  }
}
