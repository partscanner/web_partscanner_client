import { OEMSearchResult } from "./types";

export async function extractOEM(
  vehicle: { model: string; subModel?: string; year: string },
  userQuery: string
): Promise<OEMSearchResult> {
  const res = await fetch("/api/oem/extract", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: vehicle.model,
      subModel: vehicle.subModel,
      year: vehicle.year,
      query: userQuery,
    }),
  });

  if (!res.ok) {
    throw new Error("OEM service failed");
  }

  return (await res.json()) as OEMSearchResult;
}
