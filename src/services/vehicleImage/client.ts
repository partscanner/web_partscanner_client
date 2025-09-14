// src/services/vehicleImage/client.ts
const API_BASE = (import.meta.env.VITE_API_BASE_URL || "http://localhost:3001").replace(/\/+$/, "");
const FRONT_API = `${API_BASE}/api`;

export async function fetchVehicleImage(make?: string, model?: string, year?: number) {
  const params = new URLSearchParams();
  if (make) params.set("make", make);
  if (model) params.set("model", model);
  if (year) params.set("year", String(year));

  const url = `${FRONT_API}/car-image?${params.toString()}`;

  const res = await fetch(url, { headers: { Accept: "application/json" } });
  if (!res.ok) return null;

  const data = await res.json().catch(() => null);
  return data?.image || null;
}
