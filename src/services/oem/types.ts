export interface OEMSearchResult {
  partNumber: string | null;
  cleanSearch: string;
  translated?: string;         // English translation of the Hebrew query
  vin?: string;
  confidence: number;          // confidence score 0-100
}
