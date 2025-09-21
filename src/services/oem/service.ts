import { OEMSearchResult } from "./types";

async function extractOEM(
  vehicle: {
    model: string;
    subModel?: string;
    year: string;
    manufacturer?: string;
    vin?: string;
    engine?: string;
  },
  userQuery: string
): Promise<OEMSearchResult> {
  const requestPayload = {
    model: vehicle.model,
    subModel: vehicle.subModel,
    year: vehicle.year,
    manufacturer: vehicle.manufacturer,
    userQuery: userQuery,
    vin: vehicle.vin,
    engine: vehicle.engine,
  };

  // 🚨 GUARDRAILS: Check for suspicious vehicle context (dev mode only)
  if (process.env.NODE_ENV !== 'production') {
    // Check if manufacturer === model (suspicious)
    if (vehicle.manufacturer && vehicle.model && vehicle.manufacturer === vehicle.model) {
      console.warn("[OEM] Suspicious vehicle context: manufacturer===model", {
        manufacturer: vehicle.manufacturer,
        model: vehicle.model,
        note: "Backend may need to fix data mapping"
      });
    }

    // Check if manufacturer is missing but model exists
    if (!vehicle.manufacturer && vehicle.model) {
      console.warn("[OEM] Suspicious vehicle context: manufacturer is missing", {
        manufacturer: vehicle.manufacturer || 'undefined',
        model: vehicle.model,
        note: "Backend may need to fix data mapping"
      });
    }

    // 🔍 DEV DIAGNOSTICS: Log normalized vehicle view
    console.log("🔧 [OEM DEV] Normalized vehicle context:", {
      manufacturer: vehicle.manufacturer || 'undefined',
      model: vehicle.model || 'undefined',
      year: vehicle.year || 'undefined',
      hasVin: !!vehicle.vin,
      hasEngine: !!vehicle.engine,
      vinMasked: vehicle.vin ? `${vehicle.vin.substring(0, 4)}****` : 'undefined'
    });
  }

  // 🐛 DEBUG: Log the complete input search object (mask VIN for privacy)
  console.log("🔍 [OEM REQUEST] Building OEM extraction payload:", {
    vehicleDetails: {
      manufacturer: vehicle.manufacturer || 'undefined',
      model: vehicle.model || 'undefined',
      subModel: vehicle.subModel || 'undefined',
      year: vehicle.year || 'undefined',
      engine: vehicle.engine || 'undefined',
      vin: vehicle.vin ? `${vehicle.vin.substring(0, 4)}****` : 'undefined', // ✅ Masked for privacy
    },
    userQuery: userQuery,
    payloadStructure: {
      model: !!requestPayload.model,
      manufacturer: !!requestPayload.manufacturer,
      year: !!requestPayload.year,
      vin: !!requestPayload.vin, // Boolean to show presence without exposing value
      engine: !!requestPayload.engine,
      userQuery: !!requestPayload.userQuery
    }
  });

  // 🐛 DEBUG: Log that VIN and engine are being sent to OpenAI (without exposing VIN)
  console.log("📡 [OEM REQUEST] Sending to OpenAI with vehicle context:", {
    includesVin: !!vehicle.vin,
    includesEngine: !!vehicle.engine,
    hebrewQuery: userQuery,
    expectedTranslation: 'Hebrew → English'
  });

  const res = await fetch("/api/oem/extract", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(requestPayload),
  });

  if (!res.ok) {
    console.error(`❌ [OEM REQUEST] Failed with status ${res.status}: ${res.statusText}`);
    throw new Error("OEM service failed");
  }

  const oemResult = (await res.json()) as OEMSearchResult;

  // 🐛 DEBUG: Log OEM response (safe - no VIN exposure)
  console.log("✅ [OEM RESPONSE] OpenAI extraction result:", {
    partNumber: oemResult.partNumber || 'null',
    translated: oemResult.translated || 'undefined',
    cleanSearch: oemResult.cleanSearch || 'undefined',
    confidence: oemResult.confidence || 0,
    hasTranslation: !!oemResult.translated && oemResult.translated !== userQuery,
    notMockTranslation: !(oemResult.translated?.toLowerCase().includes('mock'))
  });

  return oemResult;
}

// Hace la búsqueda de OEM con reintentos y backoff
export async function findOEMWithRetry(
  vehicle: {
    model: string;
    subModel?: string;
    year: string;
    manufacturer?: string;
    vin?: string;
    engine?: string;
  },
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
    vin: vehicle.vin,
    confidence: 0,
  };
}
