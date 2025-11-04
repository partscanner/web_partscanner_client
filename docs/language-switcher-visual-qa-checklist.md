# Language Switcher - Visual QA Checklist

## Quick Visual Verification Guide

Use this checklist to manually verify the language switcher implementation.

---

## Default Load (Hebrew)

1. **Open the app in a fresh browser/incognito**
   - [ ] Page loads in Hebrew
   - [ ] Direction is RTL (text aligns right, scrollbar on left)
   - [ ] No flicker or layout shift on load
   - [ ] Globe icon visible in navbar

2. **Check localStorage**
   - Open DevTools → Application → Local Storage
   - [ ] Key `app.lang` either doesn't exist (first load) or is `'he'`

3. **Check HTML attributes**
   - Open DevTools → Elements → `<html>` tag
   - [ ] `lang="he"`
   - [ ] `dir="rtl"`

---

## Language Switcher Interaction

4. **Click Globe icon in navbar**
   - [ ] Dropdown opens below button
   - [ ] Hebrew (עברית) shows checkmark ✓
   - [ ] English shows no checkmark
   - [ ] Can navigate with arrow keys
   - [ ] Esc key closes dropdown

5. **Select English**
   - [ ] UI text changes to English immediately
   - [ ] Direction flips to LTR (text aligns left, scrollbar on right)
   - [ ] No page reload
   - [ ] No layout shift
   - [ ] Globe icon still visible

6. **Check after switch**
   - [ ] DevTools → `<html lang="en" dir="ltr">`
   - [ ] DevTools → localStorage → `app.lang = 'en'`
   - [ ] Checkmark moved to English in dropdown

---

## Categories Translation

7. **Navigate to Part Selection step**
   - **In Hebrew**:
     - [ ] Category buttons show Hebrew: "בלמים", "פילטרים", "מנוע", etc.
   - **In English** (switch language):
     - [ ] Category buttons show English: "Brakes", "Filters", "Engine", etc.

8. **Check all 12 categories**
   - [ ] Brakes / בלמים
   - [ ] Filters / פילטרים
   - [ ] Engine / מנוע
   - [ ] Electrical / חשמל
   - [ ] Tires / צמיגים
   - [ ] Oils / שמנים
   - [ ] Suspension / מתלים
   - [ ] Exhaust / פליטה
   - [ ] Cooling / קירור
   - [ ] Transmission / תיבת הילוכים
   - [ ] Body / מרכב
   - [ ] Interior / פנים

---

## Vehicle Hero Card

9. **Enter a vehicle number and view the hero card**
   - **In Hebrew**:
     - [ ] Badge shows: "פרטי רכב"
     - [ ] Labels: "יצרן", "דגם", "שנת ייצור", "צבע"
   - **In English**:
     - [ ] Badge shows: "Vehicle Details"
     - [ ] Labels: "Manufacturer", "Model", "Year", "Color"

---

## Results Step

10. **Perform a search and view results**
    - **Progress cards**:
      - Hebrew: "מחפש..." / "תוצאות נמצאו"
      - English: "Searching..." / "results found"
    
    - **Product cards** (intentional exception):
      - [ ] In Hebrew mode: All Hebrew ✓
      - [ ] In English mode: Still shows Hebrew text ✓
      - [ ] Card layout (padding, alignment) looks correct in both directions

---

## Persistence

11. **Refresh the page**
    - With English selected:
      - [ ] Page loads in English
      - [ ] Direction is LTR
      - [ ] No flicker
    
    - With Hebrew selected:
      - [ ] Page loads in Hebrew
      - [ ] Direction is RTL
      - [ ] No flicker

12. **Open new tab**
    - [ ] Language persists from first tab
    - [ ] Direction correct

13. **Navigate between steps**
    - [ ] Language maintained
    - [ ] Direction maintained

---

## RTL/LTR Layout

14. **Check common UI elements in both directions**
    
    **Hebrew (RTL)**:
    - [ ] Text aligns to the right
    - [ ] Icons on correct side (e.g., arrow in back button points right)
    - [ ] Scrollbar on left side
    - [ ] Categories grid aligns right
    - [ ] Buttons align properly
    
    **English (LTR)**:
    - [ ] Text aligns to the left
    - [ ] Icons on correct side (e.g., arrow in back button points left)
    - [ ] Scrollbar on right side
    - [ ] Categories grid aligns left
    - [ ] Buttons align properly

15. **No broken layouts**
    - [ ] No text overflow
    - [ ] No overlapping elements
    - [ ] Proper spacing in both directions
    - [ ] Cards render correctly

---

## Keyboard Accessibility

16. **Keyboard navigation**
    - [ ] Tab to Globe icon (focus ring visible)
    - [ ] Enter/Space opens dropdown
    - [ ] Arrow Up/Down navigates items
    - [ ] Enter selects item
    - [ ] Esc closes dropdown and returns focus to button

---

## Mobile/Responsive

17. **Test on mobile viewport** (DevTools → Toggle device toolbar)
    - [ ] Language switcher visible and clickable
    - [ ] Dropdown doesn't overflow
    - [ ] Categories grid responsive
    - [ ] Text readable in both languages
    - [ ] Direction flips correctly

---

## Edge Cases

18. **Clear localStorage and reload**
    - [ ] Defaults to Hebrew
    - [ ] No errors in console

19. **Switch language multiple times rapidly**
    - [ ] No race conditions
    - [ ] UI updates correctly each time

20. **Check console for errors**
    - [ ] No errors related to i18n
    - [ ] No warnings about missing keys

---

## Expected Results Summary

✅ **Pass Criteria**:
- Default loads Hebrew with RTL, no flicker
- Language switcher works smoothly
- All UI text translates (except product cards)
- Categories show correct translations
- Direction flips correctly
- Persistence works across reloads
- No layout breaks or visual glitches
- Keyboard navigation works
- Mobile responsive

---

## Sign-off

- [ ] **Visual QA Complete**
- [ ] **All checklist items passed**
- [ ] **No regressions found**
- [ ] **Ready for production**

**Tester**: _______________  
**Date**: _______________  
**Browser(s)**: _______________  
**Device(s)**: _______________

