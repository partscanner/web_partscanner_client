/**
 * Cliente mínimo para CKAN (data.gov.il).
 *
 * Mejores prácticas aplicadas:
 * - BASE_URL configurable por .env (VITE_DATA_GOV_BASE_URL).
 * - No enviar cabeceras CORS desde el cliente (el servidor controla CORS).
 * - Uso de `filters` (JSON) cuando se puede hacer match exacto.
 */

const BASE_URL = import.meta.env.VITE_DATA_GOV_BASE_URL?.replace(/\/+$/, '') 
  || 'https://data.gov.il/api/3/action';

export interface DatastoreSearchParams {
  resource_id: string;
  q?: string;
  limit?: number;
  offset?: number;
  filters?: Record<string, string | number>;
}

export async function datastoreSearch<T>(
  params: DatastoreSearchParams
): Promise<T> {
  const { resource_id, q, limit, offset, filters } = params;

  const searchParams = new URLSearchParams({ resource_id });
  if (typeof limit === 'number') searchParams.set('limit', String(limit));
  if (typeof offset === 'number') searchParams.set('offset', String(offset));
  if (q) searchParams.set('q', q);
  if (filters && Object.keys(filters).length > 0) {
    // CKAN espera `filters` como JSON string
    searchParams.set('filters', JSON.stringify(filters));
  }

  const url = `${BASE_URL}/datastore_search?${searchParams.toString()}`;

  const res = await fetch(url, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });

  if (!res.ok) {
    throw new Error(`CKAN HTTP ${res.status} ${res.statusText}`);
  }

  return res.json();
}
