import { OEMSearchResult } from "./types";
import { env } from "../../config/env";

export async function extractOEM(
  vehicle: { model: string; subModel?: string; year: string; manufacturer?: string, vin?: string, engine?: string },
  userQuery: string
): Promise<OEMSearchResult> {
  const res = await fetch(`${env.API_BASE_URL}/oem/extract`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: vehicle.model,
      subModel: vehicle.subModel,
      year: vehicle.year,
      manufacturer: vehicle.manufacturer,
      userQuery: userQuery,
      vin: vehicle.vin,
      engine: vehicle.engine,
    }),
  });

  if (!res.ok) {
    throw new Error("OEM service failed");
  }

  return (await res.json()) as OEMSearchResult;
}
