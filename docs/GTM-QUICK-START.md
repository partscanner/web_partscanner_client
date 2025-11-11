# GTM Integration - Quick Start

## ✅ Implementation Complete

Google Tag Manager has been integrated into the application with production-only loading.

**Container ID:** `GTM-PZG69L3F`

---

## Files Changed

### 1. **`src/utils/gtm.ts`** (NEW)
- GTM initialization logic
- Helper functions for custom event tracking
- Automatic production-only loading

### 2. **`src/main.tsx`** (MODIFIED)
- Added GTM initialization on app startup
- Loads before React renders

### 3. **`index.html`** (MODIFIED)
- Added noscript fallback iframe for non-JS users

---

## How It Works

### Development Environment
- GTM is **disabled** automatically
- Console shows: `🔕 GTM disabled in development environment`
- No tracking data sent
- No performance impact

### Production Environment
- GTM loads automatically on app start
- Console shows: `✅ GTM initialized: GTM-PZG69L3F`
- Tracking is active
- Events are sent to Google Analytics

---

## Testing

### Test in Development
```bash
npm run dev
```
- Open browser console
- Verify: `🔕 GTM disabled in development environment`
- Check Network tab: No requests to `googletagmanager.com`

### Test in Production Build
```bash
npm run build
npm run preview
```
- Open browser console
- Verify: `✅ GTM initialized: GTM-PZG69L3F`
- Check Network tab: Request to `googletagmanager.com/gtm.js?id=GTM-PZG69L3F`
- Type `window.dataLayer` in console: Should see array with GTM events

### Test on Live Production
1. Deploy to production
2. Visit your live site
3. Open browser DevTools
4. Check console for GTM initialization message
5. Use GTM Preview mode from GTM dashboard

---

## Usage Examples

### Track Custom Events

```typescript
import { pushGTMEvent } from '../utils/gtm';

// Example 1: Track vehicle search
pushGTMEvent('vehicle_search', {
  license_plate: 'ABC***', // Anonymized
  search_method: 'license_plate'
});

// Example 2: Track part selection
pushGTMEvent('part_selected', {
  part_name: 'Brake Pads',
  category: 'Brakes'
});

// Example 3: Track result click
pushGTMEvent('result_click', {
  platform: 'eBay',
  price: 150.00,
  currency: 'ILS'
});
```

### Track Page Views (SPA Navigation)

```typescript
import { trackPageView } from '../utils/gtm';

// Track when user navigates to a new "page" (step)
trackPageView('/vehicle', 'Vehicle Input');
trackPageView('/parts', 'Part Selection');
trackPageView('/results', 'Search Results');
```

---

## Next Steps: Configure GA4 in GTM

1. **Log into GTM Dashboard**
   - Visit: https://tagmanager.google.com
   - Select container: `GTM-PZG69L3F`

2. **Create GA4 Configuration Tag**
   - Go to "Tags" → "New"
   - Choose "Google Analytics: GA4 Configuration"
   - Enter your GA4 Measurement ID (format: `G-XXXXXXXXXX`)
   - Trigger: "All Pages"
   - Save

3. **Publish Container**
   - Click "Submit" in top right
   - Add version name and description
   - Click "Publish"

4. **Verify in GA4**
   - Open GA4 dashboard
   - Go to "Realtime" report
   - Visit your site
   - Should see active users

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| GTM not loading in production | Check `import.meta.env.MODE` is `'production'` in build |
| Events not appearing in GA4 | Verify GA4 tag is configured and published in GTM |
| `window.dataLayer` is undefined | Check GTM initialization logs in console |
| Duplicate events in dev | GTM is disabled in dev; this shouldn't happen |

### Debug Commands

```javascript
// Check if GTM is loaded
console.log(window.dataLayer);

// Check GTM container object
console.log(window.google_tag_manager);

// Manually push test event
window.dataLayer.push({
  event: 'test_event',
  test_data: 'Hello GTM'
});
```

---

## API Reference

### `initGTM()`
Initializes GTM. Called automatically in `main.tsx`.
- **Returns:** `void`
- **Environment:** Production only

### `pushGTMEvent(event, data)`
Pushes custom events to GTM dataLayer.
- **Parameters:**
  - `event` (string): Event name (e.g., 'vehicle_search')
  - `data` (object): Additional event data (optional)
- **Returns:** `void`

### `trackPageView(pagePath, pageTitle)`
Tracks virtual page views for SPA navigation.
- **Parameters:**
  - `pagePath` (string): Virtual page path (e.g., '/vehicle')
  - `pageTitle` (string): Page title (e.g., 'Vehicle Input')
- **Returns:** `void`

---

## Documentation

For complete integration details, architecture explanation, and advanced usage, see:

📄 **[GTM-INTEGRATION.md](./GTM-INTEGRATION.md)**

---

**Implementation Date:** November 11, 2025  
**Status:** ✅ Complete and Ready for Production

