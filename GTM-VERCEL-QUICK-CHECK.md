# GTM Vercel Quick Verification Card

**Container ID:** GTM-PZG69L3F  
**Quick Reference for Production Testing**

---

## ⚡ Quick Verification Steps

### 1️⃣ Deploy to Vercel

```bash
git push origin main
```

Wait for deployment to complete.

---

### 2️⃣ Open Production Site

Visit your Vercel deployment URL in Chrome/Firefox.

---

### 3️⃣ Open DevTools (F12)

---

### 4️⃣ Quick Checks

#### ✅ Check 1: Network Tab

**Filter:** `gtm`  
**Look for:** `gtm.js?id=GTM-PZG69L3F`  
**Status:** 200 OK

```
✅ PASS: Request visible with 200 status
❌ FAIL: No request or error status
```

---

#### ✅ Check 2: Console

**Look for:**
```
✅ GTM initialized: GTM-PZG69L3F
```

**Should NOT see:**
```
🔕 GTM disabled in development environment
```

```
✅ PASS: Initialization message shown
❌ FAIL: Disabled message or no message
```

---

#### ✅ Check 3: Browser Console Commands

**Run:**
```javascript
window.google_tag_manager['GTM-PZG69L3F']
```

**Expected:** Object (not undefined)

```
✅ PASS: Returns object
❌ FAIL: Returns undefined
```

**Run:**
```javascript
window.dataLayer
```

**Expected:** Array with at least 3 events

```
✅ PASS: Array with gtm.js event
❌ FAIL: Undefined or empty
```

---

## 📋 Pass/Fail Checklist

- [ ] Network: gtm.js request (200 OK)
- [ ] Console: Initialization message
- [ ] Object: `window.google_tag_manager['GTM-PZG69L3F']` exists
- [ ] Array: `window.dataLayer` has events

**All 4 checks must PASS** ✅

---

## 🔴 If Tests Fail

1. Check **[GTM-VERCEL-VERIFICATION.md](docs/GTM-VERCEL-VERIFICATION.md)** for detailed troubleshooting
2. Verify Vercel build logs
3. Disable ad blockers
4. Test from different browser

---

## ✅ If All Tests Pass

**Commit message:**
```bash
git commit -m "chore: verify GTM production load via NODE_ENV in Vercel"
git push origin main
```

**Document:**
- Date: _______
- URL: _______
- All checks: PASSED ✅

---

## 🔧 Technical Notes

**Environment Variable:** `import.meta.env.MODE`  
**Set by:** Vite during build  
**Value in Production:** `'production'`  
**Value in Development:** `'development'`

**Vercel Build Command:** `npm run build` → `vite build`  
**Result:** `import.meta.env.MODE = 'production'` → GTM loads ✅

---

## 📖 Full Documentation

See **[GTM-VERCEL-VERIFICATION.md](docs/GTM-VERCEL-VERIFICATION.md)** for:
- Detailed verification steps
- Troubleshooting guide
- Environment variable reference
- Technical explanation

---

**Quick Check Complete**  
**Ready for Production Verification**

