import { OEMServerResponse } from './types';

/** Logger global opcional */
let globalAddLog: ((type: any, message: string, platform?: string, data?: any) => void) | null = null;

export const setChatGPTDebugLogger = (
  addLog: (type: any, message: string, platform?: string, data?: any) => void
) => { globalAddLog = addLog; };

export class OEMClient {
  /** URL del servidor OEM desde .env */
  private static readonly OEM_SERVER_URL =
    (import.meta as any).env?.VITE_OEM_SERVER_URL ||
    'http://localhost:3000/api/extract-oem';

  /** Timeout por defecto (ms) */
  private static readonly DEFAULT_TIMEOUT_MS = 15_000;

  /**
   * Hace POST al servidor OEM con un userQuery.
   * Intenta parsear JSON; si falla, devuelve como texto.
   */
  static async postQuery(
    userQuery: string,
    opts?: { signal?: AbortSignal; timeoutMs?: number }
  ): Promise<OEMServerResponse | null> {
    const timeoutMs = opts?.timeoutMs ?? this.DEFAULT_TIMEOUT_MS;

    globalAddLog?.('oem', 'POST hacia OEM server', 'chatgpt', {
      url: this.OEM_SERVER_URL,
      userQuery,
    });

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const resp = await fetch(this.OEM_SERVER_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: opts?.signal ?? controller.signal,
        body: JSON.stringify({ userQuery }),
      });

      clearTimeout(timer);

      if (!resp.ok) {
        const txt = await resp.text().catch(() => '');
        throw new Error(`OEM Server error: ${resp.status} ${txt}`);
      }

      try {
        return (await resp.json()) as OEMServerResponse;
      } catch {
        const txt = await resp.text().catch(() => '');
        return { text: txt };
      }
    } catch (error: any) {
      clearTimeout(timer);
      const msg =
        error?.name === 'AbortError'
          ? `timeout (${timeoutMs}ms)`
          : error?.message || 'unknown error';
      console.error('OEMClient error:', error);
      globalAddLog?.('error', `שגיאה בחיבור לשרת OEM: ${msg}`, 'chatgpt', { error: String(error) });
      return null;
    }
  }
}
