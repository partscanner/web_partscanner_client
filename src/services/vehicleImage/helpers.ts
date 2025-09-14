// src/services/platform-search/helpers.ts (extracto)
import { fetchVehicleImage } from '../vehicleImage/client';

export async function getVehicleImageAsync(vehicleInfo?: any): Promise<string> {
  // 1) Intentar imagen real del backend
  try {
    if (vehicleInfo?.manufacturer || vehicleInfo?.model || vehicleInfo?.year) {
      const real = await fetchVehicleImage(
        vehicleInfo?.manufacturer,
        vehicleInfo?.model,
        vehicleInfo?.year
      );
      if (real) return real;
    }
  } catch {
    // silencio y caemos al fallback
  }

  // 2) Fallback a tu lógica actual:
  return await fetchVehicleImage(
    vehicleInfo?.manufacturer,
    vehicleInfo?.model,
    vehicleInfo?.year
  );
}
