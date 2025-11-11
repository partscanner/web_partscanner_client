# GTM Verification Checklist for partscanner.co.il

**Container ID:** GTM-PZG69L3F  
**Quick Reference Guide**

Use this checklist to verify your Google Tag Manager setup in 10 minutes.

---

## 🎯 Quick Status Check

### Step 1: Is GTM Code on the Website? ✅

**Status:** ✅ **YES** - Already implemented

You can verify by running:
```bash
npm run build
npm run preview
```

Then check the browser console for:
```
✅ GTM initialized: GTM-PZG69L3F
```

---

## 📋 GTM Dashboard Verification (Do This Now)

### Step 2: Access GTM Container

1. **Go to:** https://tagmanager.google.com
2. **Sign in** with your Google account
3. **Find container:** GTM-PZG69L3F
4. **Click** on the container name

**Result:** You should see the GTM dashboard

---

### Step 3: Check Your GA4 Tag ("etiqueta GA4")

Navigate to: **Tags → etiqueta GA4**

#### Tag Configuration Check:

| Setting | What to Check | Expected Value | Your Value | Status |
|---------|--------------|----------------|------------|--------|
| **Tag Type** | Should be GA4 Configuration | "Google Analytics: GA4 Configuration" | __________ | ⬜ |
| **Measurement ID** | Should start with "G-" | `G-XXXXXXXXXX` | __________ | ⬜ |
| **Trigger** | When tag fires | "All Pages" or "Initialization - All Pages" | __________ | ⬜ |
| **Status** | Is it enabled? | Green/Active (not paused) | __________ | ⬜ |

#### ⚠️ Common Issues:

- ❌ **Missing Measurement ID** → Get it from GA4: Admin → Data Streams → Your stream
- ❌ **Wrong Trigger** → Should be "All Pages" or "Initialization - All Pages"
- ❌ **Tag Paused** → Click the tag and ensure it's not paused

---

### Step 4: Check Container Publication Status

Look at the **top right** corner of the GTM interface:

| What You See | What It Means | What to Do |
|--------------|---------------|------------|
| 🟠 **"Submit" button** (orange/blue) | Changes are NOT published | Click "Submit" → "Publish" now |
| ✅ **Version number** (e.g., "Version 5") | Container is published | Good! No action needed |
| 🟡 **"X changes"** message | Unpublished changes exist | Review and publish |

#### If You Need to Publish:

1. Click **"Submit"** (top right)
2. **Version Name:** "GA4 Setup for partscanner.co.il"
3. **Description:** "Initial GA4 tag configuration"
4. Click **"Publish"**
5. **Verify:** You should see "Successfully Published Version X"

**Status:** ⬜ Published / ⬜ Need to Publish

---

### Step 5: Verify Built-In Variables

Navigate to: **Variables → Built-In Variables → Configure**

Ensure these are **enabled** (checked):

- [ ] Page Path
- [ ] Page URL
- [ ] Page Hostname
- [ ] Referrer

If not enabled, **click each one** to enable it, then **Save**.

---

## 🧪 Testing Checklist

### Test 1: Local Production Build

```bash
# Run these commands:
cd /Users/alenwuhl/Downloads/Development/projects/carPartsSearcher
npm run build
npm run preview
```

**Open browser** to the URL shown (usually http://localhost:4173)

**Open DevTools** (F12 or Cmd+Option+I)

#### Check Console:
- [ ] Shows: `✅ GTM initialized: GTM-PZG69L3F`
- [ ] No errors related to GTM

#### Check Network Tab:
- [ ] Filter: `googletagmanager.com`
- [ ] See request to: `gtm.js?id=GTM-PZG69L3F`
- [ ] Status: **200 OK**

#### Check dataLayer:
Type in console:
```javascript
window.dataLayer
```

- [ ] Returns an array (not undefined)
- [ ] Contains objects with events

**Test 1 Status:** ⬜ Pass / ⬜ Fail

---

### Test 2: GTM Preview Mode

1. **In GTM Dashboard**, click **"Preview"** (top right)
2. **Enter URL:** Your staging or production URL (or `http://localhost:4173` if using local preview)
3. **Click "Connect"**

**A new window opens** with GTM Debugger

#### In the Debug Window:

Navigate to your site and check:

- [ ] Debug console appears (split screen)
- [ ] Shows "Tag Manager Loaded"
- [ ] In "Summary" panel, see "Tags Fired" section
- [ ] "etiqueta GA4" appears in "Tags Fired"
- [ ] Click on the tag to see details
- [ ] No errors shown

**Test 2 Status:** ⬜ Pass / ⬜ Fail

---

### Test 3: GA4 Realtime Report

1. **Open Google Analytics 4:** https://analytics.google.com
2. **Select your property** (the one matching your Measurement ID)
3. **Navigate to:** Reports → Realtime
4. **In another browser tab**, visit your website
5. **Wait 5-10 seconds**, then refresh the Realtime report

#### In GA4 Realtime:

- [ ] Shows "1" active user (you)
- [ ] "Event count by Event name" shows events
- [ ] See `page_view` event
- [ ] "Users by Country" shows your location
- [ ] Data updates in real-time as you navigate

**Test 3 Status:** ⬜ Pass / ⬜ Fail

---

## 🚨 Troubleshooting Quick Fixes

### Issue: GTM Not Loading on Website

**Symptoms:** Console shows `🔕 GTM disabled` or no GTM message

**Fix:**
1. Ensure you're testing a **production build** (`npm run build && npm run preview`)
2. Check that you're not on localhost in dev mode (`npm run dev`)
3. If on live site and still not loading, check browser console for errors

---

### Issue: Tag Not Firing

**Symptoms:** GTM loads, but "etiqueta GA4" doesn't fire in Preview mode

**Fix:**
1. Check tag trigger: Should be "All Pages" or "Initialization - All Pages"
2. Ensure tag is **not paused**
3. Check for errors in tag configuration
4. Verify Measurement ID format: `G-XXXXXXXXXX`

---

### Issue: No Data in GA4

**Symptoms:** GTM loads, tag fires, but GA4 Realtime shows no users

**Fix:**
1. **Verify Measurement ID matches:**
   - ID in GTM tag: ____________
   - ID in GA4 property: ____________
   - **Must be identical**

2. **Check GA4 data stream status:**
   - GA4 → Admin → Data Streams → Your stream
   - Should show "Receiving data" (green checkmark)

3. **Wait 5-10 minutes** (sometimes takes time for first data)

4. **Disable ad blockers** and browser privacy features (uBlock, Brave Shields, etc.)

---

### Issue: Container Not Published

**Symptoms:** Changes made in GTM but not working on site

**Fix:**
1. In GTM, look for "Submit" button (top right)
2. If it's there → you have unpublished changes
3. Click "Submit" → "Publish"
4. Wait 1-2 minutes for changes to propagate
5. Clear browser cache and test again

---

## ✅ Final Verification

### All Systems Go Checklist

Complete this checklist to ensure everything is working:

#### GTM Container ✅
- [ ] Container `GTM-PZG69L3F` accessible in GTM dashboard
- [ ] Tag "etiqueta GA4" configured correctly
- [ ] Measurement ID valid (format: `G-XXXXXXXXXX`)
- [ ] Trigger set to "All Pages" or "Initialization - All Pages"
- [ ] Built-in variables enabled
- [ ] Container published (no "Submit" button showing)

#### Website Implementation ✅
- [ ] Code deployed to production
- [ ] Console shows GTM initialization message
- [ ] `window.dataLayer` exists in browser console
- [ ] Network tab shows GTM script loading
- [ ] No JavaScript errors

#### Testing ✅
- [ ] Test 1 (Local build) passed
- [ ] Test 2 (GTM Preview) passed
- [ ] Test 3 (GA4 Realtime) passed

#### Production ✅
- [ ] Deployed to live site (partscanner.co.il)
- [ ] GTM loads on live site
- [ ] Data appears in GA4 Realtime
- [ ] No errors in production
- [ ] Monitoring set up for 24-48 hours

---

## 📊 Expected Results Summary

### When Everything is Working:

**Browser Console:**
```
✅ GTM initialized: GTM-PZG69L3F
```

**Network Tab:**
```
Request: googletagmanager.com/gtm.js?id=GTM-PZG69L3F
Status: 200 OK
```

**Browser Console (`window.dataLayer`):**
```javascript
[
  {
    "gtm.start": 1699728000000,
    "event": "gtm.js"
  },
  // ... other events
]
```

**GTM Preview Mode:**
```
✅ Tags Fired:
  - etiqueta GA4
✅ No errors
```

**GA4 Realtime:**
```
✅ 1 active user (you)
✅ page_view events appearing
✅ Data updating in real-time
```

---

## 🎯 Next Steps After Verification

Once all checks pass:

1. **Monitor for 24 hours** - Ensure data continues flowing
2. **Set up custom events** (optional) - Track user actions
3. **Configure conversions** in GA4
4. **Set up audiences** for remarketing
5. **Create custom reports** in GA4

See **[GTM-QUICK-START.md](./GTM-QUICK-START.md)** for examples of custom event tracking.

---

## 📞 Need Help?

### If Tests Fail:

1. **Review:** [GTM-CONTAINER-ANALYSIS.md](./GTM-CONTAINER-ANALYSIS.md) - Full troubleshooting guide
2. **Check:** Browser console for specific error messages
3. **Use:** GTM Preview mode to debug tag firing
4. **Verify:** All steps in this checklist completed

### Resources:

- **GTM Help Center:** https://support.google.com/tagmanager
- **GA4 Help Center:** https://support.google.com/analytics
- **Your Documentation:** See docs/ folder for complete guides

---

**Checklist Version:** 1.0  
**Last Updated:** November 11, 2025  
**Estimated Time to Complete:** 10-15 minutes

---

### Quick Status Summary

Fill this in as you complete each section:

- **GTM Container Access:** ⬜ Complete
- **Tag Configuration Check:** ⬜ Complete
- **Container Published:** ⬜ Complete
- **Built-In Variables:** ⬜ Complete
- **Test 1 (Local):** ⬜ Complete
- **Test 2 (Preview):** ⬜ Complete
- **Test 3 (GA4):** ⬜ Complete
- **Production Deployment:** ⬜ Complete

**Overall Status:** ⬜ Ready / ⬜ Needs Work

---

*Print this checklist or keep it open while verifying your GTM setup.*

