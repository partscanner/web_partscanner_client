import { OEMSearchResult } from "./types";

/**
 * Llama al backend OEM para extraer datos estructurados
 */
async function extractOEM(
  vehicle: { model: string; subModel?: string; year: string; manufacturer?: string },
  userQuery: string
): Promise<OEMSearchResult> {
  const res = await fetch("/api/oem/extract", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: vehicle.model,
      subModel: vehicle.subModel,
      year: vehicle.year,
      manufacturer: vehicle.manufacturer,
      userQuery: userQuery,
    }),
  });

  if (!res.ok) {
    throw new Error("OEM service failed");
  }

  return (await res.json()) as OEMSearchResult;
}

/**
 * Hace la búsqueda de OEM con reintentos y backoff
 */
export async function findOEMWithRetry(
  vehicle: { model: string; subModel?: string; year: string; manufacturer?: string },
  userQuery: string,
  retries = 2
): Promise<OEMSearchResult> {
  let lastError: unknown;

  for (let i = 0; i <= retries; i++) {
    try {
      return await extractOEM(vehicle, userQuery);
    } catch (err) {
      lastError = err;
      const backoff = 300 * (i + 1);
      await new Promise((resolve) => setTimeout(resolve, backoff));
    }
  }

  console.error("[OEM] Failed after retries", lastError);
  return {
    partNumber: null,
    cleanSearch: userQuery,
    confidence: 0,
  };
}
