import { Platform } from './types';

export const PLATFORMS: Platform[] = [
  {
    id: 'amazon',
    name: 'Amazon',
    logo: '📦',
    description: 'חלקי רכב איכותיים עם משלוח מהיר',
    baseUrl: 'https://www.amazon.com',
    isActive: true,
    searchDelay: 1200,
  },
  // Si agregas más, decláralos acá
];

export function getPlatforms(): Platform[] {
  return PLATFORMS;
}
