export const HE_TO_EN_PARTS: Record<string, string> = {
  // --- Frases (poner primero las más largas) ---
  'דיסקי בלמים': 'brake discs',
  'דיסק בלמים': 'brake disc',
  'רפידות בלמים': 'brake pads',
  'מערכת בלימה': 'braking system',
  'איזון גלגלים': 'wheel balancing',
  'ראש צילינדרים': 'cylinder head',
  'חלק חילוף': 'replacement part',
  'שמשה קדמית': 'front windshield',
  'שמשה אחורית': 'rear windshield',
  'צינור פליטה': 'exhaust pipe',
  'משאבת שמן': 'oil pump',
  'משאבת מים': 'water pump',
  'תיבת הילוכים': 'transmission',
  'גלגל שיניים': 'steering rack', // (técnicamente rack-and-pinion, ajustado a tu mapeo)

  // --- Palabras ---
  'בלמים': 'brakes',
  'בלם': 'brake',
  'נוזל בלמים': 'brake fluid', // (si quieres, súbela a la zona de frases)
  'פילטרים': 'filters',
  'פילטר': 'filter',
  'פילטר שמן': 'oil filter',
  'פילטר אוויר': 'air filter',
  'פילטר דלק': 'fuel filter',
  'פילטר קבין': 'cabin filter',
  'פילטר אבק': 'dust filter',
  'שמן מנוע': 'engine oil',
  'שמן הילוכים': 'transmission oil',
  'נוזל קירור': 'coolant',
  'נוזל הגה': 'power steering fluid',
  'נוזל שמשות': 'windshield washer fluid',
  'מצבר': 'battery',
  'אלטרנטור': 'alternator',
  'סטרטר': 'starter',
  'נר': 'spark plug',
  'נרות': 'spark plugs',
  'סליל': 'ignition coil',
  'חוטי הצתה': 'ignition wires',
  'צמיגים': 'tires',
  'צמיג': 'tire',
  'גלגלים': 'wheels',
  'גלגל': 'wheel',
  'חישוקים': 'rims',
  'חישוק': 'rim',
  'בולמים': 'shock absorbers',
  'בולם': 'shock absorber',
  'קפיצים': 'springs',
  'קפיץ': 'spring',
  'מתלים': 'suspension',
  'מתלה': 'suspension',
  'זרוע מתלה': 'control arm',
  'מנוע': 'engine',
  'בוכנות': 'pistons',
  'בוכנה': 'piston',
  'צילינדר': 'cylinder',
  'אטם ראש': 'head gasket',
  'רמת שמן': 'oil level',
  'רדיאטור': 'radiator',
  'מאוורר': 'fan',
  'תרמוסטט': 'thermostat',
  'צינור מים': 'water hose',
  'פנס אחורי': 'tail light',
  'פנסים': 'headlights',
  'פנס': 'headlight',
  'נורה': 'bulb',
  'נורות': 'bulbs',
  'רפלקטור': 'reflector',
  'מראות': 'mirrors',
  'מראה': 'mirror',
  'שמשה': 'windshield',
  'מגב': 'wiper',
  'מגבים': 'wipers',
  'פגושים': 'bumpers',
  'פגוש': 'bumper',
  'דלתות': 'doors',
  'דלת': 'door',
  'מכסה מנוע': 'hood',
  'תא מטען': 'trunk',
  'הגה': 'steering wheel',
  'מערכת הגה': 'steering system',
  'פליטה': 'exhaust',
  'סילנסר': 'muffler',
  'קטליזטור': 'catalytic converter',
  'חלקים': 'parts',
  'חלק': 'part',
  'מקורי': 'original',
  'תחליפי': 'aftermarket',
  'איכותי': 'quality',
  'חדש': 'new',
  'משומש': 'used',
};

/**
 * Normaliza el texto hebreo:
 * - toLowerCase
 * - recorta espacios
 */
function normalizeHebrew(input: string): string {
  return (input || '').toLowerCase().trim();
}

/**
 * Traduce de HE -> EN priorizando frases largas primero.
 * Si no hay cambios, devuelve el texto original.
 */
export function translateHebrewAutoPart(text: string): string {
  const original = text ?? '';
  let working = normalizeHebrew(original);

  // 1) frases largas (multi-palabra) — ordenadas por longitud desc
  const phraseEntries = Object.entries(HE_TO_EN_PARTS)
    .filter(([k]) => k.trim().includes(' '))
    .sort((a, b) => b[0].length - a[0].length);

  for (const [he, en] of phraseEntries) {
    const re = new RegExp(`\\b${escapeRegExp(he)}\\b`, 'gi');
    working = working.replace(re, en);
  }

  // 2) palabras sueltas
  const wordEntries = Object.entries(HE_TO_EN_PARTS).filter(([k]) => !k.trim().includes(' '));
  for (const [he, en] of wordEntries) {
    const re = new RegExp(`\\b${escapeRegExp(he)}\\b`, 'gi');
    working = working.replace(re, en);
  }

  // si nada cambió, devolvemos el original tal cual (para conservar mayúsculas del user)
  return working === normalizeHebrew(original) ? original : working;
}

function escapeRegExp(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
