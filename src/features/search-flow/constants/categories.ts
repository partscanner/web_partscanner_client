/**
 * Part categories configuration
 * Uses nameKey instead of direct i18n import to avoid stale instance issues
 * Components should use t(category.nameKey) with the useTranslation hook
 */
export const partCategories = [
  { id: 'brakes', nameKey: 'parts.selection.brakes', icon: '🛑', popular: true },
  { id: 'filters', nameKey: 'parts.selection.filters', icon: '🔧', popular: true },
  { id: 'engine', nameKey: 'parts.selection.engine', icon: '⚙️', popular: false },
  { id: 'electrical', nameKey: 'parts.selection.electrical', icon: '🔌', popular: false },
  { id: 'tires', nameKey: 'parts.selection.tires', icon: '🛞', popular: true },
  { id: 'oils', nameKey: 'parts.selection.oils', icon: '🛢️', popular: true },
  { id: 'suspension', nameKey: 'parts.selection.suspension', icon: '🔩', popular: false },
  { id: 'exhaust', nameKey: 'parts.selection.exhaust', icon: '💨', popular: false },
  { id: 'cooling', nameKey: 'parts.selection.cooling', icon: '❄️', popular: false },
  { id: 'transmission', nameKey: 'parts.selection.transmission', icon: '⚡', popular: false },
  { id: 'body', nameKey: 'parts.selection.body', icon: '🚗', popular: false },
  { id: 'interior', nameKey: 'parts.selection.interior', icon: '🪑', popular: false }
] as const;
