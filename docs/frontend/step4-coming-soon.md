# Step 4 Coming Soon Placeholder

## Overview

This document describes the temporary placeholder implementation for Step 4 (Installation) of the Car Parts Searcher frontend application.

## What Changed and Why

**What**: Step 4 (Installation) UI has been temporarily replaced with a "Coming soon..." placeholder.

**Why**: The installation providers/mechanics grid is not ready for MVP release. This placeholder allows users to complete the search flow while we finish implementing the installation service providers.

## Files Modified

### Core Component
- `src/features/search-flow/steps/Installation.tsx` - Main Step 4 component

### Internationalization
- `src/i18n/locales/he.json` - Hebrew translations
- `src/i18n/locales/en.json` - English translations

### Documentation
- `docs/frontend/step4-coming-soon.md` - This documentation file

## Implementation Details

### Original UI Status
- **Status**: Commented out (not deleted)
- **Location**: Lines 45-106 in `Installation.tsx`
- **TODO Marker**: Added clear comment for future restoration

### New Placeholder Features
- **RTL Layout**: Maintains right-to-left Hebrew layout
- **Responsive Design**: Works on mobile and desktop
- **i18n Support**: All text comes from translation files
- **Test IDs**: Added for E2E testing
- **Navigation**: "Back to search" button resets the entire flow

### i18n Keys Added

#### Hebrew (`he.json`)
```json
{
  "step4": {
    "comingSoon": "בקרוב…",
    "description": "אנחנו משלימים את המסך הזה. בינתיים אפשר לחזור להתחלת החיפוש."
  },
  "actions": {
    "backToStart": "חזרה לחיפוש"
  }
}
```

#### English (`en.json`)
```json
{
  "step4": {
    "comingSoon": "Coming soon…",
    "description": "We're finishing this screen. In the meantime you can return to the start of the search."
  },
  "actions": {
    "backToStart": "Back to search"
  }
}
```

## How to Revert

To restore the original Step 4 UI:

1. **Uncomment the original code** in `Installation.tsx` (lines 45-106)
2. **Remove the placeholder section** (lines 108-130)
3. **Restore imports** (uncomment lines 5-7)
4. **Restore state variables** (uncomment lines 12-13)
5. **Restore handler functions** (uncomment lines 15-35)
6. **Test the restored functionality**

### Quick Revert Steps
```bash
# 1. Open Installation.tsx
# 2. Remove the placeholder section (lines 108-130)
# 3. Uncomment the original JSX (lines 45-106)
# 4. Uncomment the imports and functions
# 5. Test the installation flow
```

## QA Testing Steps

### Manual Testing
1. **Navigate to Step 4**: Complete the search flow to reach installation step
2. **Verify Placeholder**: Confirm "בקרוב…" message is displayed
3. **Check RTL Layout**: Ensure Hebrew text is right-aligned
4. **Test Button**: Click "חזרה לחיפוש" button
5. **Verify Navigation**: Confirm it returns to Step 1 (Vehicle Input)
6. **Test Responsiveness**: Check on mobile and desktop

### E2E Testing
- **Test ID**: `data-testid="step4-coming-soon"`
- **Button Test ID**: `data-testid="back-to-start"`
- **Expected Behavior**: Button should reset the entire search flow

## Screenshot

*TODO: Add screenshot of the placeholder UI*

## Technical Notes

### Preserved Functionality
- **RTL Layout**: `dir="rtl"` maintained
- **Styling**: Consistent with app design system
- **State Management**: Uses existing `useSearchContext`
- **Navigation**: Integrates with existing flow

### Removed Dependencies
- `mockMechanics` import (commented)
- `MechanicGrid` component (commented)
- `Popup` component (commented)
- State variables for popup management (commented)

### Performance Impact
- **Positive**: Reduced bundle size (lazy-loaded components not used)
- **Neutral**: No impact on other steps
- **Loading**: Faster Step 4 rendering

## Future Work

When ready to restore the installation functionality:

1. **Provider Integration**: Connect to real installation service APIs
2. **Location Services**: Add geolocation for nearby mechanics
3. **Booking System**: Implement appointment scheduling
4. **Payment Integration**: Add payment processing
5. **Reviews System**: Implement mechanic ratings and reviews

## Related Issues

- **MVP Release**: Enables release without incomplete installation features
- **User Experience**: Provides clear feedback about feature status
- **Development**: Allows parallel work on installation backend services

---

**Last Updated**: 2025-10-12  
**Status**: Active (temporary placeholder)  
**Next Review**: When installation providers are ready
