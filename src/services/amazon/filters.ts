import { AmazonProduct } from './types';
import { translateHebrewAutoPart } from '../../i18n/autoParts.he-en';

const CAR_PARTS_KEYWORDS = [
  'automotive','car','vehicle','auto','brake','filter','oil','battery',
  'tire','wheel','engine','transmission','suspension','exhaust',
  'headlight','taillight','mirror','bumper','radiator','alternator',
  'starter','spark plug','belt','hose','gasket','bearing','part','parts',
  'replacement','oem','aftermarket','compatible','fit','fits',
];

const IRRELEVANT_KEYWORDS = [
  'clothing','shirt','dress','shoes','book','toy','game','phone case',
  'jewelry','watch','headphones','speaker',
];

export function filterCarPartsProducts(
  products: AmazonProduct[],
  partName: string
): AmazonProduct[] {
  if (!products?.length) return [];

  const q = (translateHebrewAutoPart(partName) || partName).toLowerCase();

  const filtered = products.filter((p) => {
    const title = (p.product_title || '').toLowerCase();
    const containsPartName = q.split(' ').some((w) => w.length > 2 && title.includes(w));
    const containsAutoKW = CAR_PARTS_KEYWORDS.some((k) => title.includes(k));
    const isIrrelevant = IRRELEVANT_KEYWORDS.some((k) => title.includes(k));
    return (containsPartName || containsAutoKW) && !isIrrelevant;
  });

  // Si el filtro dejó muy poco, devolvemos los originales (hasta 10)
  return (filtered.length < 3 ? products : filtered).slice(0, 10);
}
