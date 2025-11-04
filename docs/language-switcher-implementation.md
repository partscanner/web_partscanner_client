# Language Switcher Implementation

## Overview

A language switcher has been added to the navbar that allows users to switch between Hebrew (default) and English. The implementation includes proper RTL/LTR handling, persistence, and accessibility.

## Features

- **Two languages**: Hebrew (עברית) and English
- **Default**: Hebrew with RTL layout
- **Persistence**: Language choice saved in `localStorage` under key `app.lang`
- **Global RTL/LTR**: Direction changes globally when language is switched
- **No page reload**: Language changes instantly without reload
- **Keyboard accessible**: Full keyboard navigation support (Tab, Enter, Space, Arrow keys, Esc)
- **Result cards stay in Hebrew**: Product result cards always display in Hebrew regardless of global language

## Implementation Details

### 1. Language Switcher Component

**Location**: `src/components/LanguageSwitcher.tsx`

- Globe icon button in navbar
- Dropdown with two language options (Hebrew, English)
- Checkmark next to active language
- Closes on outside click or Esc key
- Keyboard navigation with arrow keys
- Focus management for accessibility

### 2. i18n Configuration Updates

**Location**: `src/i18n/config.ts`

Changes:
- Reads initial language from `localStorage` on boot (key: `app.lang`)
- Defaults to Hebrew if no stored value
- Sets `document.documentElement.lang` and `dir` attributes before first paint
- Prevents flicker/layout shift on load

Key functions:
- `getInitialLanguage()`: Reads from localStorage or defaults to 'he'
- `setInitialDirection()`: Sets `lang` and `dir` on document root

### 3. Hebrew-Only i18n Instance

**Location**: `src/i18n/hebrewOnly.ts`

Purpose: Provides a separate i18n instance that is always locked to Hebrew, used by components that should not change language (e.g., product result cards).

### 4. ResultCard Component Update

**Location**: `src/features/search-flow/components/ResultCard.tsx`

Changes:
- Imports `hebrewOnlyI18n` instance
- Uses `useTranslation('translation', { i18n: hebrewOnlyI18n })` instead of global i18n
- Component now always displays in Hebrew regardless of global language setting

### 5. App Component Updates

**Location**: `src/app/App.tsx`

Changes:
- Imports `LanguageSwitcher` component
- Added to navbar: `<nav className="flex items-center gap-2 flex-shrink-0"><LanguageSwitcher /></nav>`
- Removed hardcoded `dir="rtl"` from main container (now inherits from `document.documentElement`)

### 6. HTML Updates

**Location**: `index.html`

Note: The `lang="he"` and `dir="rtl"` attributes in the initial HTML are overridden by the i18n config before React mounts, ensuring correct language/direction based on stored preference.

## User Flow

1. **Initial load**:
   - i18n config reads `localStorage.getItem('app.lang')`
   - If found and valid (he/en), uses that language
   - If not found, defaults to Hebrew
   - Sets `document.documentElement.lang` and `dir` attributes
   - React app mounts with correct language and direction

2. **Language switch**:
   - User clicks Globe icon in navbar
   - Dropdown opens with Hebrew and English options
   - User selects a language
   - `i18n.changeLanguage()` called
   - `document.documentElement.lang` and `dir` updated
   - Language saved to `localStorage`
   - UI updates instantly without reload
   - Product result cards remain in Hebrew

3. **Subsequent loads**:
   - Stored language preference is applied before first paint
   - No flicker or layout shift

## RTL/LTR Handling

- Uses Tailwind's logical properties (`start`/`end` instead of `left`/`right`)
- Direction automatically flips when language changes
- Components inherit direction from document root
- Icons and layout elements properly mirror in RTL

## Accessibility

- Globe button has `aria-label="Change language"`
- Dropdown uses proper ARIA roles (`menu`, `menuitem`)
- Keyboard navigation:
  - Tab: Focus button
  - Enter/Space: Open/close dropdown or select option
  - Arrow keys: Navigate dropdown items
  - Esc: Close dropdown and return focus to button
- Checkmark icon marked `aria-hidden="true"`
- Focus visible states for all interactive elements
- WCAG AA contrast maintained in all themes

## Storage

**Key**: `app.lang`  
**Values**: `'he'` | `'en'`  
**Location**: `localStorage`

## Files Modified

1. `src/components/LanguageSwitcher.tsx` (new)
2. `src/i18n/config.ts`
3. `src/i18n/hebrewOnly.ts` (new)
4. `src/app/App.tsx`
5. `src/features/search-flow/components/ResultCard.tsx`
6. `docs/language-switcher-implementation.md` (new)

## Testing Checklist

- [ ] Default load shows Hebrew with RTL layout
- [ ] Switching to English flips UI to LTR without page reload
- [ ] Language choice persists across page reloads
- [ ] Result product cards stay in Hebrew when global language is English
- [ ] Dropdown closes on outside click
- [ ] Dropdown closes on Esc key
- [ ] Keyboard-only navigation works (Tab, Enter, Arrow keys)
- [ ] No layout shift or flicker on initial load
- [ ] Navbar spacing looks correct in both languages
- [ ] All interactive elements have visible focus states
- [ ] Works correctly in dark mode

## Future Enhancements

- Add more languages (Arabic, Russian, etc.)
- Add language-specific fonts if needed
- Consider adding language-specific number/date formatting

