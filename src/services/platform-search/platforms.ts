import { Platform } from './types';

export const PLATFORMS: Platform[] = [
  {
    id: 'amazon',
    name: 'Amazon',
    logo: '📦', // caja, símbolo de envíos
    description: 'חלקי רכב איכותיים עם משלוח מהיר מכל העולם',
    baseUrl: 'https://www.amazon.com',
    isActive: true,
    searchDelay: 1200,
  },
  {
    id: 'ebay',
    name: 'eBay',
    logo: '🛒', // carrito de compras, marketplace global
    description: 'זירת מסחר עולמית עם מבחר ענק של חלקים',
    baseUrl: 'https://www.ebay.com',
    isActive: true,
    searchDelay: 1400,
  },
  // {
  //   id: 'temu',
  //   name: 'Temu',
  //   logo: '✨', // brillos, símbolo de precios זולים
  //   description: 'מחירים תחרותיים במיוחד ומגוון רחב של מוצרים',
  //   baseUrl: 'https://www.temu.com',
  //   isActive: true,
  //   searchDelay: 1500,
  // },
  // {
  //   id: 'aliexpress',
  //   name: 'AliExpress',
  //   logo: '🛍️', // shopping bag, global marketplace
  //   description: 'מוצרים מכל העולם במחירים תחרותיים ומשלוח חינם',
  //   baseUrl: 'https://www.aliexpress.com',
  //   isActive: true,
  //   searchDelay: 1600,
  // },
  // {
  //   id: 'madeinchina',
  //   name: 'Made-in-China',
  //   logo: '🏭', // factory, made in china
  //   description: 'פלטפורמת ייצור סינית עם חלקי רכב איכותיים במחירי יצרן',
  //   baseUrl: 'https://www.made-in-china.com',
  //   isActive: true,
  //   searchDelay: 1700,
  // },
];

export function getPlatforms(): Platform[] {
  return PLATFORMS;
}
