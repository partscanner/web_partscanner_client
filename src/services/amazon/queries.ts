import { translateHebrewAutoPart } from '../../i18n/autoParts.he-en';
import { logAmazon } from './logger';

export function buildCarPartsQuery(
  partName: string,
  vehicleInfo?: any
): string {
  const parts: string[] = [];

  if (vehicleInfo?.manufacturer) parts.push(vehicleInfo.manufacturer);
  if (vehicleInfo?.model) parts.push(vehicleInfo.model);
  if (vehicleInfo?.sub_model) parts.push(vehicleInfo.sub_model);
  if (vehicleInfo?.year) parts.push(String(vehicleInfo.year));

  const translated = translateHebrewAutoPart(partName);
  parts.push(translated);

  if (!vehicleInfo?.manufacturer) parts.push('car part automotive');

  const finalQuery = parts.join(' ');
  logAmazon('api', `שאילתה סופית לאמזון: "${finalQuery}"`, { parts, vehicleInfo });
  return finalQuery;
}
