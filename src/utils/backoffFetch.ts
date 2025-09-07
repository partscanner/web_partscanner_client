// Backoff + manejo de 429/5xx y respeto de Retry-After
export interface BackoffOptions {
  maxRetries?: number;     // por defecto 3
  baseDelayMs?: number;    // por defecto 600 ms
  timeoutMs?: number;      // abort total por defecto 20s
}

function sleep(ms: number) {
  return new Promise(r => setTimeout(r, ms));
}

export async function fetchWithBackoff(
  input: RequestInfo | URL,
  init: RequestInit = {},
  opts: BackoffOptions = {}
): Promise<Response> {
  const maxRetries = opts.maxRetries ?? 3;
  const base = opts.baseDelayMs ?? 600;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), opts.timeoutMs ?? 20000);

  try {
    let attempt = 0;
    // Clonar headers para poder leer Retry-After en reintentos
    while (true) {
      try {
        const res = await fetch(input, { ...init, signal: controller.signal });

        // 2xx: ok
        if (res.ok) return res;

        // 403: cortar y devolver el error tal cual (normalmente suscripción)
        if (res.status === 403) {
          // devolvemos el response para que el caller lea el body
          return res;
        }

        // 429/5xx: reintentar con backoff
        if ((res.status === 429 || (res.status >= 500 && res.status <= 599)) && attempt < maxRetries) {
          attempt++;
          // respetar Retry-After si viene
          const ra = res.headers.get('Retry-After');
          const retryAfterMs = ra ? Number(ra) * 1000 : null;
          const jitter = Math.floor(Math.random() * 250);
          const delay = retryAfterMs ?? base * Math.pow(2, attempt - 1) + jitter;
          await sleep(delay);
          continue;
        }

        // Otros estados: devolver para que el caller maneje
        return res;
      } catch (err: any) {
        // Abort u otros errores de red: reintento salvo último intento
        if (attempt >= maxRetries) throw err;
        attempt++;
        const jitter = Math.floor(Math.random() * 250);
        await sleep(base * Math.pow(2, attempt - 1) + jitter);
      }
    }
  } finally {
    clearTimeout(timeout);
  }
}
