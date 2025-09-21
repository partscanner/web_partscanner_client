export interface VehicleInfo {
  license_number: string;
  manufacturer: string;
  model: string;
  sub_model?: string;
  year: number;
  chassis_number?: string;
  engine_volume?: string;
  fuel_type?: string;
  color?: string;
  test_date?: string;
  ownership_date?: string;
}

// Estructura base de CKAN /datastore_search
export interface GovernmentApiResponse<T = any> {
  success: boolean;
  result?: {
    records: T[];
    total: number;
  };
  error?: { message: string };
}

// Registro tal como viene de data.gov.il (nombres en hebreo)
export interface GovVehicleRecord {
  mispar_rechev: string;
  tozeret_nm: string;
  kinuy_mishari: string;
  degem_manoa?: string;
  shnat_yitzur: number;
  mispar_shilda?: string;
  misgeret?: string; // VIN field
  nefach_manoa?: string;
  sug_delek_nm?: string;
  tzeva_rechev?: string;
  tokef_dt?: string;
  mivchan_acharon_dt?: string;
}
