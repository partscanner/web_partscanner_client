// Servicio de búsqueda de imágenes (Google CSE) usando: types, client, queryBuilder

import type { GoogleSearchResponse, ImageSearchResult } from './types';
import { googleImageSearch, ensureGoogleEnv } from './client';
import { buildImageSearchQuery } from './queryBuilder.ts';

// Logger opcional compatible con tu patrón
let globalAddLog:
  | ((type: any, message: string, platform?: string, data?: any) => void)
  | null = null;

export const setImageSearchDebugLogger = (
  addLog: (type: any, message: string, platform?: string, data?: any) => void
) => {
  globalAddLog = addLog;
};

export class ImageSearchService {
  /**
   * Busca imágenes para una pieza específica (Google CSE)
   */
  static async searchPartImages(
    partName: string,
    vehicleInfo?: any,
    maxResults: number = 5
  ): Promise<ImageSearchResult[]> {
    try {
      ensureGoogleEnv();

      const query = buildImageSearchQuery(partName, vehicleInfo);
      const num = Math.max(1, Math.min(maxResults, 10)); // CSE máx. 10 por request

      if (globalAddLog) {
        globalAddLog('api', `Google CSE query: "${query}" (num=${num})`, 'google', {
          partName,
          vehicleInfo,
        });
      }

      const params = new URLSearchParams({
        q: query,
        searchType: 'image',
        num: String(num),
        safe: 'active',
        imgType: 'photo',
        imgSize: 'medium',
        // fileType en CSE no acepta lista separada por comas; dejamos jpg (mejor compat)
        fileType: 'jpg',
        rights:
          'cc_publicdomain,cc_attribute,cc_sharealike,cc_noncommercial,cc_nonderived',
      });

      const response = await googleImageSearch(params);

      if (!response.ok) {
        const text = await response.text().catch(() => '');
        throw new Error(`Google API error: ${response.status} ${text}`);
      }

      const data: GoogleSearchResponse = await response.json();

      const items = data.items || [];

      if (globalAddLog) {
        globalAddLog('result', `Google CSE devolvió ${items.length} imágenes`, 'google', {
          total: items.length,
        });
      }

      return items;
    } catch (err) {
      console.error('Error searching for part images:', err);
      return [];
    }
  }

  /**
   * Búsqueda de imágenes para múltiples piezas (rate-limited paralelo)
   */
  static async searchMultiplePartImages(
    parts: Array<{ name: string; vehicleInfo?: any }>,
    maxResultsPerPart: number = 3
  ): Promise<Map<string, ImageSearchResult[]>> {
    const results = new Map<string, ImageSearchResult[]>();

    const tasks = parts.map(async (part, i) => {
      // pequeño delay progresivo para suavizar el rate limit
      await new Promise((r) => setTimeout(r, i * 200));
      try {
        const imgs = await this.searchPartImages(
          part.name,
          part.vehicleInfo,
          maxResultsPerPart
        );
        results.set(part.name, imgs);
      } catch (e) {
        console.error(`Error searching images for ${part.name}:`, e);
        results.set(part.name, []);
      }
    });

    await Promise.all(tasks);
    return results;
  }

  /**
   * Filtra imágenes por calidad y relevancia básica
   */
  static filterQualityImages(images: ImageSearchResult[]): ImageSearchResult[] {
    return images.filter((img) => {
      const minW = 200;
      const minH = 200;

      if (!img?.image) return false;
      if (img.image.width < minW || img.image.height < minH) return false;

      const allowed = ['jpg', 'jpeg', 'png'];
      const fmt = (img.fileFormat || '').toLowerCase();
      if (fmt && !allowed.includes(fmt)) return false;

      const maxBytes = 5 * 1024 * 1024; // 5MB
      if (img.image.byteSize && img.image.byteSize > maxBytes) return false;

      return true;
    });
  }

  /**
   * Selecciona la mejor imagen en base a tamaño, relación de aspecto y título
   */
  static getBestImage(images: ImageSearchResult[]): ImageSearchResult | null {
    if (!images || images.length === 0) return null;

    const filtered = this.filterQualityImages(images);
    if (filtered.length === 0) return images[0];

    const sorted = filtered.sort(
      (a, b) => this.score(b) - this.score(a)
    );

    return sorted[0];
  }

  /**
   * Calcula un score de calidad
   */
  private static score(img: ImageSearchResult): number {
    let s = 0;

    // tamaño ideal ~ 400x300
    const area = img.image.width * img.image.height;
    const ideal = 400 * 300;
    const areaDiff = Math.abs(area - ideal);
    s += Math.max(0, 100 - (areaDiff / ideal) * 100);

    // relación de aspecto ~ 4:3
    const ratio = img.image.width / img.image.height;
    const idealRatio = 4 / 3;
    const ratioDiff = Math.abs(ratio - idealRatio);
    s += Math.max(0, 50 - ratioDiff * 25);

    // relevancia por título
    const t = (img.title || '').toLowerCase();
    if (t.includes('car') || t.includes('auto')) s += 20;
    if (t.includes('part') || t.includes('component')) s += 15;

    return s;
  }

  /**
   * Devuelve una URL proxied si el host no suele permitir CORS
   */
  static getProxiedImageUrl(imageUrl: string): string {
    try {
      const url = new URL(imageUrl);
      const corsOk = ['images.unsplash.com', 'images.pexels.com', 'cdn.pixabay.com'];
      if (corsOk.some((d) => url.hostname.includes(d))) return imageUrl;
      return `/api/proxy-image?url=${encodeURIComponent(imageUrl)}`;
    } catch {
      return imageUrl;
    }
  }

  /**
   * Verifica disponibilidad de la imagen con HEAD
   */
  static async checkImageAvailability(imageUrl: string): Promise<boolean> {
    try {
      const res = await fetch(imageUrl, { method: 'HEAD' });
      return res.ok;
    } catch {
      return false;
    }
  }
}
