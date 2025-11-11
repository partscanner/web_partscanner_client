# GTM Vercel Production Verification Guide

**Container ID:** GTM-PZG69L3F  
**Environment:** Vercel Production  
**Date:** November 11, 2025

---

## ✅ Understanding the Implementation

### How Environment Detection Works

**Current Implementation:**
```typescript
// src/utils/gtm.ts (line 16)
if (import.meta.env.MODE !== 'production') {
    console.log('🔕 GTM disabled in development environment');
    return;
}
```

### Vercel Build Process

When Vercel deploys your app, it runs:

```bash
npm run build  # Executes: vite build
```

**What happens:**
1. Vercel sets `NODE_ENV=production` (Node.js environment variable)
2. Vite's build process automatically sets `import.meta.env.MODE = 'production'`
3. During build, all instances of `import.meta.env.MODE` are **replaced** with the string `'production'`
4. The compiled JavaScript will have: `if ('production' !== 'production')` → evaluates to `false`
5. GTM initialization code executes ✅

**Result:** GTM loads in production, disabled in development

---

## 🧪 Verification Procedure

### Step 1: Deploy to Vercel

#### Option A: Push to Main (Recommended)

```bash
# Ensure all changes are committed
git status

# Push to remote (triggers automatic Vercel deploy)
git push origin main
```

Vercel will automatically:
- Detect the push
- Run `npm run build`
- Deploy to production URL

#### Option B: Manual Deploy via Vercel CLI

```bash
# If using Vercel CLI
vercel --prod
```

---

### Step 2: Access Deployed Site

**Production URL:** Your Vercel deployment URL (e.g., `https://your-app.vercel.app`)

1. Open the production URL in a browser
2. Open Browser DevTools (F12 or Cmd+Option+I)

---

### Step 3: Verify GTM Script Loading

#### ✅ Check 1: Network Tab

**Steps:**
1. Open DevTools → **Network** tab
2. **Filter:** Type `gtm` in the filter box
3. **Refresh** the page (Cmd+R or Ctrl+R)

**Expected Result:**
```
Request URL: https://www.googletagmanager.com/gtm.js?id=GTM-PZG69L3F
Status: 200 OK
Type: script
```

**Visual:**
```
Name                           Status    Type      Size
gtm.js?id=GTM-PZG69L3F        200       script    ~30KB
```

✅ **Pass:** GTM script request visible with status 200  
❌ **Fail:** No request to gtm.js

---

#### ✅ Check 2: Console Messages

**Steps:**
1. Open DevTools → **Console** tab
2. Look for GTM initialization messages

**Expected Result:**
```
✅ GTM initialized: GTM-PZG69L3F
```

**Should NOT see:**
```
🔕 GTM disabled in development environment
```

✅ **Pass:** See initialization message  
❌ **Fail:** See disabled message or no message

---

#### ✅ Check 3: window.google_tag_manager

**Steps:**
1. Open DevTools → **Console** tab
2. Type and execute:

```javascript
window.google_tag_manager
```

**Expected Result:**
```javascript
{
  "GTM-PZG69L3F": {
    // GTM container object
    dataLayer: {...},
    // ... other properties
  }
}
```

**Alternative Check:**
```javascript
window.google_tag_manager['GTM-PZG69L3F']
```

**Expected:** Returns an object (not `undefined`)

✅ **Pass:** Object exists  
❌ **Fail:** Returns `undefined`

---

#### ✅ Check 4: window.dataLayer

**Steps:**
1. Open DevTools → **Console** tab
2. Type and execute:

```javascript
window.dataLayer
```

**Expected Result:**
```javascript
[
  {
    "gtm.start": 1699728000000,  // Timestamp
    "event": "gtm.js",            // ✅ Required
    "gtm.uniqueEventId": 3
  },
  {
    "event": "gtm.dom",
    "gtm.uniqueEventId": 4
  },
  {
    "event": "gtm.load",
    "gtm.uniqueEventId": 5
  }
]
```

**Key Verification:**
- dataLayer is an **array** ✅
- Contains at least 3 events ✅
- First event has `"event": "gtm.js"` ✅

✅ **Pass:** Array with GTM events  
❌ **Fail:** `undefined` or empty array

---

### Step 4: Verify Development Environment (Local)

**Important:** GTM should be **disabled** in development.

**Steps:**
1. Run local development server:
   ```bash
   npm run dev
   ```

2. Open `http://localhost:5173` in browser
3. Open DevTools → Console

**Expected Result:**
```
🔕 GTM disabled in development environment
```

**Network Tab:** No requests to `googletagmanager.com`

✅ **Pass:** GTM disabled message shown  
❌ **Fail:** GTM loads in development

---

## 📋 Complete Verification Checklist

### Production Environment (Vercel)

- [ ] **Network Request**
  - [ ] `gtm.js?id=GTM-PZG69L3F` request visible
  - [ ] Status: 200 OK
  - [ ] Type: script

- [ ] **Console Messages**
  - [ ] Shows: `✅ GTM initialized: GTM-PZG69L3F`
  - [ ] No "disabled" message

- [ ] **Browser Objects**
  - [ ] `window.google_tag_manager['GTM-PZG69L3F']` exists
  - [ ] `window.dataLayer` is an array
  - [ ] dataLayer contains `gtm.js` event

- [ ] **No Errors**
  - [ ] No JavaScript errors in console
  - [ ] No 404 or network errors
  - [ ] GTM script loads successfully

### Development Environment (Local)

- [ ] **GTM Disabled**
  - [ ] Console shows: `🔕 GTM disabled in development environment`
  - [ ] No requests to `googletagmanager.com`
  - [ ] `window.dataLayer` is `undefined` or doesn't exist

---

## 🔍 Troubleshooting

### Issue 1: GTM Not Loading on Vercel

**Symptoms:**
- No gtm.js request in Network tab
- Console shows "disabled" message or no message

**Possible Causes:**
1. **Build issue:** Vite didn't set MODE to 'production'
2. **Ad blocker:** Browser extension blocking GTM
3. **CSP headers:** Content Security Policy blocking external scripts

**Solutions:**

**A. Check Vercel Build Logs:**
```bash
# In Vercel dashboard
1. Go to Deployments
2. Click on latest deployment
3. View build logs
4. Verify "vite build" ran successfully
```

**B. Verify Environment Variables:**
```javascript
// Add temporary debug log in src/utils/gtm.ts (line 15)
console.log('🔍 DEBUG - import.meta.env.MODE:', import.meta.env.MODE);

if (import.meta.env.MODE !== 'production') {
    console.log('🔕 GTM disabled in development environment');
    return;
}
```

Deploy and check console output.

**C. Disable Ad Blockers:**
- Temporarily disable uBlock Origin, AdBlock, Brave Shields, etc.
- Refresh page
- Check if GTM loads

**D. Check CSP Headers:**
```javascript
// In console
fetch(document.location.href).then(r => {
    console.log('CSP:', r.headers.get('content-security-policy'))
});
```

If CSP is blocking, add to Vercel config:
```javascript
// vercel.json
{
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        {
          "key": "Content-Security-Policy",
          "value": "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com; ..."
        }
      ]
    }
  ]
}
```

---

### Issue 2: GTM Loads in Development

**Symptoms:**
- GTM loads when running `npm run dev`
- Should only load in production

**Cause:**
- Code modification or environment variable override

**Solution:**
1. Check `src/utils/gtm.ts` for modifications
2. Ensure line 16 has: `if (import.meta.env.MODE !== 'production')`
3. Restart dev server: `npm run dev`

---

### Issue 3: 403 Forbidden on GTM Script

**Symptoms:**
- Network tab shows: `gtm.js` with status 403

**Cause:**
- Corporate firewall or network restrictions

**Solution:**
- Test from different network
- Contact network administrator

---

## 📊 Expected vs. Actual Results Table

| Check | Expected (Production) | Actual | Status |
|-------|----------------------|--------|--------|
| **GTM Script Request** | `gtm.js?id=GTM-PZG69L3F` (200) | _____ | ⬜ |
| **Console Message** | `✅ GTM initialized: GTM-PZG69L3F` | _____ | ⬜ |
| **window.google_tag_manager** | Object exists | _____ | ⬜ |
| **window.dataLayer** | Array with events | _____ | ⬜ |
| **No Errors** | No console errors | _____ | ⬜ |

| Check | Expected (Development) | Actual | Status |
|-------|----------------------|--------|--------|
| **GTM Disabled** | `🔕 GTM disabled...` | _____ | ⬜ |
| **No GTM Requests** | No gtm.js requests | _____ | ⬜ |

---

## 🚀 Post-Verification Actions

### If All Tests Pass ✅

1. **Document Results:**
   - Screenshot Network tab showing gtm.js request
   - Screenshot Console showing initialization message
   - Note deployment URL and timestamp

2. **Commit Verification:**
   ```bash
   git add docs/GTM-VERCEL-VERIFICATION.md
   git commit -m "chore: verify GTM production load via NODE_ENV in Vercel"
   git push origin main
   ```

3. **Update Status:**
   - Mark verification complete in project documentation
   - Notify team of successful GTM deployment

---

### If Tests Fail ❌

1. **Review Troubleshooting Section** (above)
2. **Check Vercel Build Logs**
3. **Verify Code Hasn't Changed:**
   ```bash
   git diff main src/utils/gtm.ts
   ```
4. **Test Local Production Build:**
   ```bash
   npm run build
   npm run preview
   ```
   If works locally but not on Vercel, issue is deployment-specific.

---

## 🔐 Environment Variable Reference

### Vite Environment Variables

| Variable | Development | Production | Notes |
|----------|-------------|------------|-------|
| `import.meta.env.MODE` | `'development'` | `'production'` | Set by Vite automatically |
| `import.meta.env.DEV` | `true` | `false` | Boolean shorthand |
| `import.meta.env.PROD` | `false` | `true` | Boolean shorthand |

### Vercel Environment

| Variable | Value | Set By | Used By |
|----------|-------|--------|---------|
| `NODE_ENV` | `production` | Vercel | Node.js process |
| `VERCEL` | `1` | Vercel | Detection flag |
| `VERCEL_ENV` | `production` | Vercel | Vercel-specific |

**Important:** Our code uses `import.meta.env.MODE` (Vite), not `NODE_ENV` (Node.js).  
These are **different but related** - Vite sets its own variables based on build mode.

---

## 📖 How It Works: Technical Explanation

### Build-Time Replacement

Vite performs **static replacement** during build:

**Source Code:**
```typescript
if (import.meta.env.MODE !== 'production') {
    return;
}
```

**After Vite Build (Production):**
```javascript
if ('production' !== 'production') {  // Always false
    return;
}
```

**Result:** Dead code elimination - the `return` statement is removed entirely by the bundler.

**After Vite Build (Development):**
```javascript
if ('development' !== 'production') {  // Always true
    return;
}
```

**Result:** GTM initialization is skipped.

---

## ✅ Success Criteria Summary

### Production Deployment Must Show:

1. ✅ GTM script request to `gtm.js?id=GTM-PZG69L3F`
2. ✅ Status 200 OK
3. ✅ Console message: `✅ GTM initialized: GTM-PZG69L3F`
4. ✅ `window.google_tag_manager['GTM-PZG69L3F']` exists
5. ✅ `window.dataLayer` is array with `gtm.js` event
6. ✅ No JavaScript errors

### Development Environment Must Show:

1. ✅ Console message: `🔕 GTM disabled in development environment`
2. ✅ No requests to `googletagmanager.com`
3. ✅ `window.dataLayer` undefined or empty

---

## 📝 Quick Test Commands

### Production Build Test (Local)

```bash
# Build and preview locally
npm run build && npm run preview

# Then in browser console:
window.google_tag_manager['GTM-PZG69L3F']  // Should exist
window.dataLayer                            // Should be array
```

### Development Test (Local)

```bash
# Start dev server
npm run dev

# Then in browser console (should see disabled message)
# No GTM objects should exist
```

---

## 🎯 Final Verification Statement

Once all checks pass, document:

**Statement:**
```
✅ GTM (GTM-PZG69L3F) verified working on Vercel production deployment
   - Date: [Date]
   - URL: [Production URL]
   - Verified by: [Your name]
   - All checks passed: Network request (200), dataLayer initialized, no errors
   - Development environment correctly disabled GTM
```

**Commit:**
```bash
git commit -m "chore: verify GTM production load via NODE_ENV in Vercel"
```

---

**Verification Guide Complete**  
**Implementation Status:** ✅ Ready for Vercel Production Testing

---

*Follow this guide step-by-step after deploying to Vercel to ensure GTM loads correctly in production.*

