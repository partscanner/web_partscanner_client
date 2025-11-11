# Google Tag Manager (GTM) Integration Guide

**Container ID:** `GTM-PZG69L3F`  
**Target:** React + Vite SPA  
**Environment:** Production Only

---

## 1. Analysis & Explanation

### How GTM Integration Works in Modern Web Apps

Google Tag Manager (GTM) is a tag management system that allows you to manage and deploy marketing tags (snippets of code or tracking pixels) without modifying the codebase. GTM acts as a central hub where you configure tags (like Google Analytics 4), triggers (when tags fire), and variables (data passed to tags).

#### The Two-Part GTM Snippet

Google provides two code snippets when you create a GTM container:

1. **`<head>` Script Tag** (JavaScript-based)
   - **Purpose:** This is the primary GTM loader. It asynchronously loads the GTM container JavaScript file from Google's servers.
   - **Functionality:** 
     - Initializes the `dataLayer` array (GTM's data structure for passing information)
     - Loads the container configuration and all defined tags
     - Executes tags based on triggers (page views, clicks, custom events)
   - **Placement:** Must be placed as high as possible in the `<head>` to ensure early initialization
   - **Why `<head>`:** Ensures GTM loads before the page content renders, allowing tags to fire on page load events

2. **`<noscript>` Iframe Fallback** (Non-JavaScript fallback)
   - **Purpose:** Provides a fallback tracking mechanism for browsers with JavaScript disabled
   - **Functionality:** 
     - Uses an invisible iframe to load a basic version of GTM
     - Allows limited tracking via image pixels
     - Far less capable than the JavaScript version (no custom events, variables, etc.)
   - **Placement:** Immediately after the opening `<body>` tag
   - **Why `<body>`:** Must be in the body to render the iframe; should be first to load before other content

### GTM in Single Page Applications (SPAs)

In traditional multi-page applications, each page load triggers GTM naturally. However, in React SPAs:

**Challenge:** Navigation happens client-side without full page reloads, so GTM doesn't automatically track "page views" for route changes.

**Solution:** 
- GTM still initializes correctly on the initial page load
- For route changes, you need to manually push events to `dataLayer`:
  ```javascript
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    event: 'page_view',
    page_path: '/new-route',
    page_title: 'New Page'
  });
  ```
- This is typically done in a router listener or `useEffect` hook

**Important:** For GA4, modern implementations often use GA4's built-in SPA support through GTM configuration rather than manual dataLayer pushes.

### Potential Pitfalls in Modern JS Frameworks

1. **Multiple Initializations**
   - **Issue:** In development with Hot Module Replacement (HMR), GTM might initialize multiple times
   - **Impact:** Duplicate tracking events, inflated metrics
   - **Solution:** Only load GTM in production, or add initialization guards

2. **Build-Time vs. Runtime**
   - **Issue:** Vite processes `index.html` at build time; you can't use runtime logic there
   - **Impact:** Can't conditionally include/exclude GTM snippets based on runtime environment
   - **Solution:** Include snippets in HTML but add conditional initialization, or use environment-specific builds

3. **Content Security Policy (CSP)**
   - **Issue:** Strict CSP headers might block GTM's inline scripts or third-party domains
   - **Impact:** GTM fails to load silently
   - **Solution:** Whitelist GTM domains (`*.googletagmanager.com`, `*.google-analytics.com`) in CSP

4. **Hydration Issues (SSR/SSG)**
   - **Issue:** In SSR frameworks, GTM scripts in `<head>` can interfere with React hydration
   - **Impact:** Console warnings, potential hydration mismatches
   - **Solution:** Not applicable to this project (pure CSR), but worth noting for future SSR migrations

5. **GDPR/Cookie Consent**
   - **Issue:** GTM may set cookies before user consent
   - **Impact:** Legal compliance issues in EU/EEA
   - **Solution:** Implement consent mode or delay GTM initialization until consent

---

## 2. Planning

### Architecture Analysis

**Current Setup:**
- **Framework:** React 18 + TypeScript
- **Build Tool:** Vite
- **Rendering:** Client-Side Rendering (CSR) only - Single Page Application
- **Entry Point:** `index.html` → `src/main.tsx` → `App.tsx`
- **Environment Config:** `src/config/env.ts` with `env.PROD` flag
- **Router:** Custom step-based flow (not React Router, but similar SPA behavior)

### Injection Strategy

For this Vite + React SPA, the cleanest approach is:

#### Approach: Direct HTML Injection with Environment Awareness

**Rationale:**
- Vite bundles `index.html` as the entry point
- GTM must load before React to catch early events
- Direct HTML injection is the most reliable method (recommended by Google)
- Environment filtering happens at build time using Vite's conditional comments (not available) OR at runtime via initialization guard

**Implementation Plan:**

1. **GTM Scripts in `index.html`**
   - Add `<head>` script snippet high in the `<head>` section (after meta charset, before other scripts)
   - Add `<noscript>` iframe immediately after opening `<body>` tag

2. **Environment-Aware Initialization**
   - Include GTM snippets in all builds (dev and prod)
   - Add a runtime check in the GTM script to only initialize in production
   - Use Vite's `import.meta.env.PROD` injected into a global variable

3. **Universal Scope**
   - Since this is an SPA with a single `index.html`, GTM will be available across all "pages" (steps in the flow)
   - No additional setup needed for routing (though you may want to track step changes later via dataLayer)

### Placement Details

#### `<head>` Script Tag
- **Location:** In `index.html`, within `<head>`, ideally:
  - After `<meta charset>` and `<meta viewport>` (required for valid HTML)
  - Before any other analytics or tracking scripts
  - Before the app's main script (`/src/main.tsx`)
- **Why:** Early initialization ensures GTM is ready before React renders

#### `<noscript>` Iframe
- **Location:** In `index.html`, immediately after the opening `<body>` tag
  - Before `<div id="root"></div>`
- **Why:** Provides fallback tracking for non-JS users (rare but important for completeness)

### SSR vs. CSR Considerations

**Not Applicable:** This project is pure CSR (Client-Side Rendered SPA). 

**If migrating to SSR in the future:**
- Use a GTM library like `react-gtm-module` or Next.js GTM plugin
- Inject GTM via `_document.tsx` or equivalent
- Ensure scripts don't cause hydration mismatches

---

## 3. Implementation

### Step 1: Add GTM to `index.html`

We'll modify the `index.html` file to include both GTM snippets with environment-aware initialization.

#### Modified `index.html`:

```html
<!doctype html>
<html lang="he" dir="rtl">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/vite.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>חיפוש חלקי רכב - מצא חלקים בכל הפלטפורמות</title>
    <meta name="description" content="פלטפורמת חיפוש חלקי רכב מתקדמת. חפש לפי מספר רכב או חלק ספציפי וקבל תוצאות מכל הפלטפורמות המובילות בישראל" />
    
    <!-- Google Tag Manager - Production Only -->
    <script>
      (function() {
        // Environment detection: Only run GTM in production
        // Vite injects import.meta.env.MODE at build time, but not in HTML
        // We'll check if we're on localhost or a dev domain
        var isDev = window.location.hostname === 'localhost' || 
                    window.location.hostname === '127.0.0.1' ||
                    window.location.hostname.includes('dev') ||
                    window.location.hostname.includes('staging');
        
        if (!isDev) {
          // Initialize dataLayer
          window.dataLayer = window.dataLayer || [];
          
          // GTM Initialization
          (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
          new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
          j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
          'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
          })(window,document,'script','dataLayer','GTM-PZG69L3F');
        } else {
          console.log('🔕 GTM disabled in development environment');
        }
      })();
    </script>
    <!-- End Google Tag Manager -->
    
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Heebo:wght@300;400;500;600;700&display=swap" rel="stylesheet">
  </head>
  <body>
    <!-- Google Tag Manager (noscript) - Production Only -->
    <noscript>
      <iframe src="https://www.googletagmanager.com/ns.html?id=GTM-PZG69L3F"
              height="0" width="0" style="display:none;visibility:hidden"
              title="Google Tag Manager"></iframe>
    </noscript>
    <!-- End Google Tag Manager (noscript) -->
    
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

### Step 2: Environment Detection Logic

The script above uses hostname-based detection for environment:
- **Development:** `localhost`, `127.0.0.1`, or hostnames containing `dev` or `staging`
- **Production:** Any other hostname (e.g., your actual domain)

**Alternative: Using Vite Environment Variables**

Vite doesn't support conditional logic directly in `index.html`, but you can use a more robust approach with a separate GTM initialization module:

#### Option B: External GTM Initializer (More Robust)

**1. Create `src/utils/gtm.ts`:**

```typescript
/**
 * Google Tag Manager Initialization
 * Only loads GTM in production environments
 */

const GTM_ID = 'GTM-PZG69L3F';

declare global {
  interface Window {
    dataLayer: any[];
  }
}

export function initGTM(): void {
  // Only initialize in production
  if (import.meta.env.MODE !== 'production') {
    console.log('🔕 GTM disabled in development environment');
    return;
  }

  // Initialize dataLayer
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    'gtm.start': new Date().getTime(),
    event: 'gtm.js'
  });

  // Load GTM script
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`;
  
  const firstScript = document.getElementsByTagName('script')[0];
  firstScript.parentNode?.insertBefore(script, firstScript);

  console.log('✅ GTM initialized:', GTM_ID);
}

/**
 * Push custom events to GTM dataLayer
 * @param event - Event name
 * @param data - Additional event data
 */
export function pushGTMEvent(event: string, data: Record<string, any> = {}): void {
  if (!window.dataLayer) {
    console.warn('GTM dataLayer not initialized');
    return;
  }

  window.dataLayer.push({
    event,
    ...data
  });
}

/**
 * Track virtual page views (for SPA navigation)
 * @param pagePath - The virtual page path
 * @param pageTitle - The page title
 */
export function trackPageView(pagePath: string, pageTitle: string): void {
  pushGTMEvent('page_view', {
    page_path: pagePath,
    page_title: pageTitle
  });
}
```

**2. Initialize GTM in `src/main.tsx`:**

```typescript
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { I18nextProvider } from 'react-i18next';
import App from './app/App.tsx';
import HealthGate from './app/HealthGate.tsx';
import './index.css';
import i18n from './i18n/config';
import { initGTM } from './utils/gtm'; // Import GTM initializer

// Initialize GTM as early as possible
initGTM();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <I18nextProvider i18n={i18n}>
      <HealthGate>
        <App />
      </HealthGate>
    </I18nextProvider>
  </StrictMode>
);
```

**3. Simplify `index.html` (remove inline script):**

```html
<!doctype html>
<html lang="he" dir="rtl">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/vite.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>חיפוש חלקי רכב - מצא חלקים בכל הפלטפורמות</title>
    <meta name="description" content="פלטפורמת חיפוש חלקי רכב מתקדמת. חפש לפי מספר רכב או חלק ספציפי וקבל תוצאות מכל הפלטפורמות המובילות בישראל" />
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Heebo:wght@300;400;500;600;700&display=swap" rel="stylesheet">
  </head>
  <body>
    <!-- Google Tag Manager (noscript) fallback -->
    <noscript>
      <iframe src="https://www.googletagmanager.com/ns.html?id=GTM-PZG69L3F"
              height="0" width="0" style="display:none;visibility:hidden"
              title="Google Tag Manager"></iframe>
    </noscript>
    <!-- End Google Tag Manager (noscript) -->
    
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

### Recommendation: Choose One Approach

**Option A (Direct HTML):**
- ✅ Simpler, fewer files
- ✅ Follows Google's official implementation
- ⚠️ Environment detection via hostname (less robust)
- ⚠️ Harder to extend with custom tracking

**Option B (External Module):**
- ✅ Cleaner separation of concerns
- ✅ Uses Vite's `import.meta.env.MODE` for accurate environment detection
- ✅ Provides helper functions for custom events
- ✅ Easier to test and extend
- ⚠️ Slightly delayed GTM load (after React init, but before render)

**Recommended:** **Option B** for better maintainability and accuracy.

---

## 4. Verification & Testing

### Testing in Development

1. **Start dev server:**
   ```bash
   npm run dev
   ```

2. **Check console:**
   - Should see: `🔕 GTM disabled in development environment`
   - No GTM scripts should load

3. **Verify in Network tab:**
   - No requests to `googletagmanager.com` should appear

### Testing in Production Build

1. **Build and preview:**
   ```bash
   npm run build
   npm run preview
   ```

2. **Check console:**
   - Should see: `✅ GTM initialized: GTM-PZG69L3F`

3. **Verify in Network tab:**
   - Should see a request to `https://www.googletagmanager.com/gtm.js?id=GTM-PZG69L3F`
   - Status should be 200 OK

4. **Check GTM dataLayer:**
   - Open browser console and type: `window.dataLayer`
   - Should see an array with initial GTM events

5. **Use Google Tag Assistant (Browser Extension):**
   - Install: [Tag Assistant Legacy](https://chrome.google.com/webstore/detail/tag-assistant-legacy-by-g/kejbdjndbnbjgmefkgdddjlbokphdefk)
   - Click extension → Enable → Refresh page
   - Should detect GTM container `GTM-PZG69L3F`

### Testing on Live Production

1. **After deployment, visit production URL**

2. **Open browser DevTools:**
   - Console: Check for GTM initialization log
   - Network: Verify GTM script loads
   - Application > Cookies: Check for `_ga`, `_gid` cookies (after GA4 is configured in GTM)

3. **Use GTM Preview Mode:**
   - Go to GTM dashboard: [tagmanager.google.com](https://tagmanager.google.com)
   - Select container `GTM-PZG69L3F`
   - Click "Preview" button
   - Enter your production URL
   - Debug window will open showing all fired tags in real-time

---

## 5. Next Steps: Configuring GA4 in GTM

Once GTM is installed and verified, you'll need to configure Google Analytics 4 in the GTM dashboard:

### 5.1 Create GA4 Configuration Tag

1. **Log into GTM:** [tagmanager.google.com](https://tagmanager.google.com)
2. **Select your container:** `GTM-PZG69L3F`
3. **Create a new tag:**
   - Click "Tags" → "New"
   - Tag Configuration → Choose "Google Analytics: GA4 Configuration"
   - Measurement ID: Enter your GA4 Measurement ID (format: `G-XXXXXXXXXX`)
   - Triggering: Select "All Pages" (or "Initialization - All Pages")
4. **Save and publish**

### 5.2 Track Page Views (Optional for SPA)

For single-page apps, you may want to manually track step changes:

1. **In your React app**, use the `pushGTMEvent` helper (if using Option B):

```typescript
// Example: Track step navigation
import { trackPageView } from '../utils/gtm';

// In your SearchProvider or App component:
useEffect(() => {
  const stepPaths = {
    VEHICLE_INPUT: '/vehicle',
    PART_SELECTION: '/parts',
    RESULTS: '/results',
    INSTALLATION: '/installation'
  };

  const stepTitles = {
    VEHICLE_INPUT: 'Vehicle Input',
    PART_SELECTION: 'Part Selection',
    RESULTS: 'Search Results',
    INSTALLATION: 'Installation Services'
  };

  const path = stepPaths[state.currentStep];
  const title = stepTitles[state.currentStep];

  if (path && title) {
    trackPageView(path, title);
  }
}, [state.currentStep]);
```

2. **In GTM**, create a trigger for the `page_view` event and link it to GA4 tags.

### 5.3 Track Custom Events

Example custom events you might want to track:

- **Vehicle search:** When user submits license plate
- **Part selection:** When user picks a part category
- **Result click:** When user clicks on a marketplace result
- **Installation inquiry:** When user selects a mechanic

**Implementation:**

```typescript
import { pushGTMEvent } from '../utils/gtm';

// Example: Track vehicle search
function handleVehicleSubmit(licensePlate: string) {
  pushGTMEvent('vehicle_search', {
    license_plate: licensePlate.substring(0, 3) + '***', // Anonymize for privacy
    search_method: 'license_plate'
  });
  
  // ... rest of your logic
}

// Example: Track part selection
function handlePartSelect(partName: string, category: string) {
  pushGTMEvent('part_selected', {
    part_name: partName,
    category: category
  });
}

// Example: Track result click
function handleResultClick(platform: string, partPrice: number) {
  pushGTMEvent('result_click', {
    platform: platform,
    price: partPrice,
    currency: 'ILS'
  });
}
```

Then in GTM, create custom event triggers and tags for these events.

---

## 6. Privacy & Compliance Considerations

### GDPR & Cookie Consent

If your users are in the EU/EEA, you may need to:

1. **Implement Cookie Consent Banner:**
   - Use a library like `react-cookie-consent` or a dedicated consent management platform
   - Wait for user consent before initializing GTM

2. **Google Consent Mode:**
   - Configure GTM to respect consent choices
   - Update `initGTM()` to set default consent state:

```typescript
window.dataLayer = window.dataLayer || [];
function gtag() { window.dataLayer.push(arguments); }

gtag('consent', 'default', {
  'ad_storage': 'denied',
  'analytics_storage': 'denied'
});

// After user grants consent:
gtag('consent', 'update', {
  'ad_storage': 'granted',
  'analytics_storage': 'granted'
});

// Then initialize GTM
```

3. **Privacy Policy:**
   - Inform users about data collection via GA4/GTM
   - Provide opt-out mechanisms

### Data Anonymization

Consider anonymizing sensitive data before sending to GTM:
- Partial license plates (first 3 digits only)
- Hash user IDs
- Avoid sending personal information (names, emails, phone numbers)

---

## 7. Troubleshooting

### Common Issues

| Issue | Cause | Solution |
|-------|-------|----------|
| GTM not loading | Environment check blocking it | Verify production domain doesn't match dev conditions |
| `window.dataLayer` undefined | GTM not initialized | Check console for init logs; verify script loads |
| Duplicate events | Multiple GTM initializations | Add initialization guard; check HMR in dev |
| CSP blocking GTM | Content Security Policy headers | Whitelist GTM domains in CSP |
| No data in GA4 | GA4 not configured in GTM | Create GA4 Configuration Tag in GTM dashboard |
| Events not firing | Incorrect trigger setup | Use GTM Preview mode to debug |

### Debug Commands

```javascript
// Check if GTM loaded
console.log(window.dataLayer);

// Check GTM container
console.log(window.google_tag_manager);

// Manually push test event
window.dataLayer.push({
  event: 'test_event',
  test_data: 'Hello GTM'
});
```

---

## 8. Summary

✅ **Chosen Approach:** External GTM module (Option B) for production-only loading  
✅ **Container ID:** `GTM-PZG69L3F`  
✅ **Files Modified:**
- `index.html` - Added noscript fallback
- `src/main.tsx` - Initialize GTM on app start
- `src/utils/gtm.ts` - New file for GTM logic

✅ **Environment Handling:** Uses `import.meta.env.MODE` to load only in production  
✅ **Universal Scope:** Single `index.html` ensures GTM is available across all app steps  
✅ **Next Steps:** Configure GA4 in GTM dashboard and set up custom event tracking

---

## Appendix: Full Code Snippets

### A. `src/utils/gtm.ts` (Complete File)

```typescript
/**
 * Google Tag Manager Initialization
 * Only loads GTM in production environments
 */

const GTM_ID = 'GTM-PZG69L3F';

declare global {
  interface Window {
    dataLayer: any[];
  }
}

export function initGTM(): void {
  // Only initialize in production
  if (import.meta.env.MODE !== 'production') {
    console.log('🔕 GTM disabled in development environment');
    return;
  }

  // Initialize dataLayer
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    'gtm.start': new Date().getTime(),
    event: 'gtm.js'
  });

  // Load GTM script
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`;
  
  const firstScript = document.getElementsByTagName('script')[0];
  firstScript.parentNode?.insertBefore(script, firstScript);

  console.log('✅ GTM initialized:', GTM_ID);
}

/**
 * Push custom events to GTM dataLayer
 * @param event - Event name
 * @param data - Additional event data
 */
export function pushGTMEvent(event: string, data: Record<string, any> = {}): void {
  if (!window.dataLayer) {
    console.warn('GTM dataLayer not initialized');
    return;
  }

  window.dataLayer.push({
    event,
    ...data
  });
}

/**
 * Track virtual page views (for SPA navigation)
 * @param pagePath - The virtual page path
 * @param pageTitle - The page title
 */
export function trackPageView(pagePath: string, pageTitle: string): void {
  pushGTMEvent('page_view', {
    page_path: pagePath,
    page_title: pageTitle
  });
}
```

### B. Modified `src/main.tsx`

```typescript
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { I18nextProvider } from 'react-i18next';
import App from './app/App.tsx';
import HealthGate from './app/HealthGate.tsx';
import './index.css';
import i18n from './i18n/config'; // Import i18n instance (not side-effect)
import { initGTM } from './utils/gtm'; // Import GTM initializer

// Initialize GTM as early as possible
initGTM();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <I18nextProvider i18n={i18n}>
      <HealthGate>
        <App />
      </HealthGate>
    </I18nextProvider>
  </StrictMode>
);
```

### C. Modified `index.html`

```html
<!doctype html>
<html lang="he" dir="rtl">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/vite.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>חיפוש חלקי רכב - מצא חלקים בכל הפלטפורמות</title>
    <meta name="description" content="פלטפורמת חיפוש חלקי רכב מתקדמת. חפש לפי מספר רכב או חלק ספציפי וקבל תוצאות מכל הפלטפורמות המובילות בישראל" />
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Heebo:wght@300;400;500;600;700&display=swap" rel="stylesheet">
  </head>
  <body>
    <!-- Google Tag Manager (noscript) fallback -->
    <noscript>
      <iframe src="https://www.googletagmanager.com/ns.html?id=GTM-PZG69L3F"
              height="0" width="0" style="display:none;visibility:hidden"
              title="Google Tag Manager"></iframe>
    </noscript>
    <!-- End Google Tag Manager (noscript) -->
    
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

---

**Document Version:** 1.0  
**Last Updated:** November 11, 2025  
**Prepared For:** carPartsSearcher Frontend Integration

