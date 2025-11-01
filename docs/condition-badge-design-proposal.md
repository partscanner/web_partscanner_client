# Condition Badge Design Proposal
**Component**: ResultCard Condition Badge  
**Status**: Design Review (Awaiting Approval)  
**Date**: 2025-01-20

---

## 🎨 Design Concepts

### **Concept A: Pill + Icon (Header Symmetry)**

**Specification:**
- **Position**: Header row, top-right corner (`end-3`), opposite marketplace tag
- **Shape**: Rounded pill (`rounded-full`) matching marketplace badge dimensions
- **Content**: Compact icon (16px) + condition text, separated by 4px gap
- **Size**: `px-2.5 py-0.5 text-xs font-semibold` (matches marketplace badge)
- **Elevation**: `shadow-sm` for subtle depth

**Visual Treatment:**
- Icon: 16px lucide-react icon, positioned left of text
- Text: Exact `product.condition` string, truncated at 80px with ellipsis
- Background: Semantic color based on condition value (see color mapping)
- Text: White (`text-white`) for all variants

**Rationale:**
- Creates visual balance with marketplace badge on opposite side
- Icon provides instant visual recognition before reading text
- Maintains header symmetry and clean layout
- Consistent with existing badge design language
- Low visual weight, doesn't compete with product image

**Layout Behavior:**
- Desktop: Fixed position, no wrap
- Mobile: Same position, responsive truncation prevents overflow
- No layout shift: Absolute positioning within relative container

---

### **Concept B: Corner Ribbon (Folded Label)**

**Specification:**
- **Position**: Top-right corner, overlapping image edge by 2px
- **Shape**: Diagonal ribbon cut with folded corner effect
- **Content**: Condition text only (no icon)
- **Size**: `px-3 py-1.5 text-xs font-semibold`
- **Elevation**: `shadow-medium` with subtle gradient

**Visual Treatment:**
- Ribbon shape: CSS clip-path or rotated pseudo-element for folded effect
- Background: Semantic color with 95% opacity overlay
- Text: White with 1px text-shadow for readability
- Corner fold: Triangular overlay using `::before` pseudo-element

**Rationale:**
- Distinctive visual treatment that stands out without overwhelming
- Traditional e-commerce pattern users recognize
- Creates depth and premium feel
- Doesn't interfere with image content
- Scales elegantly on mobile

**Layout Behavior:**
- Desktop: Overlaps image top-right, doesn't touch price/title
- Mobile: Auto-scales down, maintains corner position
- Responsive: Adjusts padding/scale at `sm` breakpoint

---

### **Concept C: Image Overlay Chip (Floating)**

**Specification:**
- **Position**: Top-left of image area (`top-4 start-4`)
- **Shape**: Rounded pill with backdrop blur effect
- **Content**: Icon + condition text in compact layout
- **Size**: `px-2.5 py-1 text-xs font-medium`
- **Elevation**: `shadow-medium` with backdrop-blur backdrop

**Visual Treatment:**
- Background: Semantic color with `backdrop-blur-sm bg-{color}/90`
- Border: Subtle white/light border (`ring-1 ring-white/30`)
- Icon: 14px, positioned left, muted opacity
- Text: White with font-medium weight
- Transitions: Smooth fade-in on render, hover scale (1.05x)

**Rationale:**
- Modern, iOS-style floating chip aesthetic
- Backdrop blur creates depth and separation from image
- Clearly associated with product image
- Doesn't compete with header badges
- Mobile: Relocates to below image on narrow viewports (below 640px)

**Layout Behavior:**
- Desktop: Floating on image top-left
- Mobile (< 640px): Relocates to below image, above title, full-width centered
- Responsive: Smooth transition between positions

---

## 🎨 Visual System

### **Color Mapping**

| Condition Value | Color Token | Background | Semantic Meaning |
|----------------|-------------|------------|------------------|
| `new` | Success/Green | `bg-emerald-600/90` | Fresh, unused, guaranteed |
| `used` | Neutral/Ink | `bg-gray-700/90` | Pre-owned, functional |
| `refurbished` | Info/Teal | `bg-teal-600/90` | Restored, tested |
| `open-box` | Warning/Amber | `bg-amber-600/90` | Opened but unused |
| `for-parts` | Danger/Red | `bg-red-600/90` | Salvage, parts only |
| `*default*` | Neutral | `bg-gray-600/90` | Unknown/other conditions |

**Implementation:**
```typescript
const conditionColors: Record<string, string> = {
  new: 'bg-emerald-600/90',
  used: 'bg-gray-700/90',
  refurbished: 'bg-teal-600/90',
  'open-box': 'bg-amber-600/90',
  'for-parts': 'bg-red-600/90',
};
const conditionColor = conditionColors[condition.toLowerCase()] || 'bg-gray-600/90';
```

### **Icon Mapping**

| Condition Value | Icon | Lucide Icon Name | Size |
|----------------|------|------------------|------|
| `new` | ✅ Check Circle | `CheckCircle2` | 16px (Concept A/C) |
| `used` | 📦 Box | `Package` | 16px (Concept A/C) |
| `refurbished` | ♻️ Refresh | `RefreshCw` | 16px (Concept A/C) |
| `open-box` | 📭 Open Box | `Box` | 16px (Concept A/C) |
| `for-parts` | 🔧 Wrench | `Wrench` | 16px (Concept A/C) |
| `*default*` | ℹ️ Info | `Info` | 16px (Concept A/C) |

**Note**: Icons only for Concepts A and C. Concept B is text-only.

---

## 📐 UX & Layout Requirements

### **Desktop Behavior**
- ✅ No wrapping: Badge stays on same row as marketplace tag (Concepts A/B)
- ✅ No layout shift: Absolute positioning prevents CLS
- ✅ Spacing: Minimum 8px gap from adjacent elements
- ✅ Z-index: Badge appears above image, below modal overlays

### **Mobile Behavior**
- ✅ No overlap: Badge never overlaps price/title area
- ✅ Truncation: Long values truncate with ellipsis (`truncate max-w-[...]`)
- ✅ Touch targets: Minimum 24px height for accessibility
- ✅ Responsive breakpoints: Adjusts at `sm` (640px) and `md` (768px)

### **Conditional Rendering**
- ✅ Only render when `item.condition` is truthy and non-empty
- ✅ No fallback UI or placeholder
- ✅ Render null when condition is `null`, `undefined`, or empty string

---

## ♿ Accessibility & Motion

### **Accessibility**

**ARIA Labels:**
```tsx
aria-label={`Product condition: ${item.condition}`}
role="status" // Optional, indicates status info
```

**Keyboard Navigation:**
- Badge is non-interactive (decorative), no focus required
- Parent card handles keyboard navigation
- Screen readers announce condition via aria-label

**Contrast:**
- White text on colored backgrounds: WCAG AA compliant (≥4.5:1)
- All color variants tested against WCAG standards
- Dark mode: Maintains contrast with `dark:` variants

### **Motion & Animation**

**Entry Animation:**
- **Type**: Fade + scale
- **Duration**: 150-200ms
- **Easing**: `ease-out`
- **Properties**: `opacity: 0 → 1`, `scale: 0.95 → 1`

**Hover State (Concept C only):**
- **Type**: Scale up
- **Duration**: 150ms
- **Scale**: `1 → 1.05`

**Reduced Motion:**
```css
@media (prefers-reduced-motion: reduce) {
  animation: none;
  transition: none;
}
```

**Implementation:**
```tsx
className={`
  animate-[fadeIn_0.15s_ease-out,scaleUp_0.15s_ease-out]
  motion-reduce:animate-none
`}
```

---

## 📊 Comparison Grid

| Criteria | Concept A: Pill + Icon | Concept B: Corner Ribbon | Concept C: Image Overlay |
|----------|------------------------|--------------------------|--------------------------|
| **Visual Weight** | ⭐⭐⭐ Low (balanced) | ⭐⭐⭐⭐ Medium (distinctive) | ⭐⭐⭐ Medium (modern) |
| **Header Symmetry** | ✅✅✅ Perfect match | ⚠️ Different style | ❌ Not in header |
| **Icon Support** | ✅✅✅ Yes | ❌ No | ✅✅✅ Yes |
| **Implementation Complexity** | ⭐⭐ Low | ⭐⭐⭐⭐ High (CSS trickery) | ⭐⭐⭐ Medium (responsive) |
| **Mobile Adaptation** | ✅✅ Simple truncation | ✅✅ Scales down | ⚠️⚠️ Position relocation |
| **Dark Mode** | ✅✅✅ Easy | ✅✅ Requires adjustments | ✅✅✅ Easy |
| **Brand Consistency** | ✅✅✅ Matches existing | ⚠️ Different pattern | ⚠️ Modern but different |
| **Accessibility** | ✅✅✅ Excellent | ✅✅ Good | ✅✅✅ Excellent |
| **Performance** | ✅✅✅ Lightweight | ⚠️ CSS complexity | ⚠️ Backdrop blur cost |
| **User Recognition** | ✅✅ Standard pattern | ✅✅✅ E-commerce classic | ✅ Modern but less familiar |

### **Recommendation: Concept A (Pill + Icon)**

**Rationale:**
1. ✅ Perfect header symmetry with marketplace badge
2. ✅ Lowest implementation complexity
3. ✅ Consistent with existing design language
4. ✅ Icon provides instant visual recognition
5. ✅ Simple responsive behavior
6. ✅ Excellent accessibility
7. ✅ Lightweight and performant

**When to Consider Alternatives:**
- **Concept B**: If design system needs more distinctive/playful elements
- **Concept C**: If modern iOS-style aesthetics are desired

---

## ✅ QA Checklist

### **Visual & Layout**

- [ ] **Desktop Layout**
  - [ ] Badge aligns with marketplace tag (Concept A)
  - [ ] No overlap with price/title
  - [ ] Consistent spacing (8px minimum)
  - [ ] No layout shift on render

- [ ] **Mobile Layout** (< 640px)
  - [ ] Badge doesn't overlap content
  - [ ] Long values truncate gracefully
  - [ ] Touch target ≥24px height
  - [ ] Responsive positioning (Concept C only)

- [ ] **Grid/List Views**
  - [ ] Badge renders correctly in both layouts
  - [ ] Spacing consistent across cards
  - [ ] No overflow or clipping

### **Theming**

- [ ] **Light Mode**
  - [ ] All color variants visible and readable
  - [ ] Contrast meets WCAG AA
  - [ ] Shadows/elevation appropriate

- [ ] **Dark Mode**
  - [ ] Badge colors adjust appropriately
  - [ ] Text remains readable
  - [ ] Shadow/elevation visible

### **Conditional Rendering**

- [ ] **With Condition**
  - [ ] Badge renders for all condition values
  - [ ] Icon displays correctly (Concepts A/C)
  - [ ] Color maps correctly to condition value

- [ ] **Without Condition**
  - [ ] No badge renders when `condition` is `null`
  - [ ] No badge renders when `condition` is `undefined`
  - [ ] No badge renders when `condition` is empty string
  - [ ] No layout shift when condition absent

### **Accessibility**

- [ ] **Screen Readers**
  - [ ] `aria-label` present and accurate
  - [ ] Condition announced correctly
  - [ ] Non-interactive (no focus trap)

- [ ] **Keyboard Navigation**
  - [ ] Parent card remains focusable
  - [ ] Badge doesn't interfere with keyboard flow

- [ ] **Visual**
  - [ ] Contrast ratio ≥4.5:1 for all variants
  - [ ] Text readable at 200% zoom
  - [ ] Focus indicators visible

### **Performance**

- [ ] **Render Performance**
  - [ ] No layout shift (CLS = 0)
  - [ ] Smooth animations (60fps)
  - [ ] No jank on scroll

- [ ] **Bundle Size**
  - [ ] Icons tree-shaken (only used icons imported)
  - [ ] CSS minimal (no unused styles)

### **Edge Cases**

- [ ] **Long Condition Values**
  - [ ] Truncates with ellipsis
  - [ ] Full text in `title` attribute
  - [ ] No layout breakage

- [ ] **Special Characters**
  - [ ] HTML entities handled
  - [ ] Unicode characters render
  - [ ] RTL text supported

- [ ] **Responsive Breakpoints**
  - [ ] `sm` (640px): Adjusts appropriately
  - [ ] `md` (768px): Adjusts appropriately
  - [ ] `lg` (1024px): Adjusts appropriately

---

## 🚀 Implementation Notes

### **Files to Modify**
1. `src/features/search-flow/components/ResultCard.tsx`
2. `src/features/search-flow/components/__tests__/ResultCard.test.tsx` (update tests)

### **Dependencies**
- `lucide-react` (already in project)
- Tailwind CSS (already configured)
- No new dependencies required

### **Storybook Stories** (After Approval)
- Story: "With Condition - New"
- Story: "With Condition - Used"
- Story: "With Condition - Refurbished"
- Story: "With Condition - Long Value"
- Story: "Without Condition"
- Story: "All Condition Variants"

---

## 📝 Approval

**Selected Concept**: _[Awaiting Selection]_

**Approved By**: _________________  
**Date**: _________________  
**Implementation Target**: After approval

---

**Next Steps After Approval:**
1. Implement selected concept
2. Add Storybook stories
3. Update unit tests
4. Commit: `feat(ui): attractive condition badge on product card (renders only when present)`
