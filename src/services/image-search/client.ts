// Cliente HTTP fino para Google Custom Search (images)

const API_BASE_URL = 'https://www.googleapis.com/customsearch/v1';

const GOOGLE_API_KEY: string =
  (import.meta as any).env?.VITE_GOOGLE_API_KEY || '';
const GOOGLE_CSE_ID: string =
  (import.meta as any).env?.VITE_GOOGLE_CSE_ID || '';

export function ensureGoogleEnv(): void {
  if (!GOOGLE_API_KEY || !GOOGLE_CSE_ID) {
    // No lanzamos excepción para no romper UI; devolvemos [] en capa de servicio
    console.error(
      'Google CSE no configurado. Define VITE_GOOGLE_API_KEY y VITE_GOOGLE_CSE_ID en tu .env'
    );
  }
}

export async function googleImageSearch(params: URLSearchParams): Promise<Response> {
  // Adjunta key y cx siempre en el cliente
  const qs = new URLSearchParams(params);
  if (!qs.has('key')) qs.set('key', GOOGLE_API_KEY);
  if (!qs.has('cx')) qs.set('cx', GOOGLE_CSE_ID);

  const url = `${API_BASE_URL}?${qs.toString()}`;
  return fetch(url, { method: 'GET' });
}
