// Construcción de queries para Google CSE (images)

interface VehicleInfoLike {
  manufacturer?: string;
  model?: string;
  year?: number | string;
}

export function buildImageSearchQuery(
  partName: string,
  vehicleInfo?: VehicleInfoLike
): string {
  const parts: string[] = [];

  // término principal
  if (partName) parts.push(partName);

  // contexto del vehículo
  if (vehicleInfo) {
    if (vehicleInfo.manufacturer) parts.push(String(vehicleInfo.manufacturer));
    if (vehicleInfo.model) parts.push(String(vehicleInfo.model));
    if (vehicleInfo.year) parts.push(String(vehicleInfo.year));
  }

  // sesgo al dominio automotriz + imágenes de piezas
  parts.push('car part', 'automotive');

  return parts.join(' ');
}
