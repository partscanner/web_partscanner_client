# Environment Configuration Guide

This document explains how to configure the frontend to connect to the backend API using the `VITE_API_URL` environment variable.

## Quick Setup

### Development (.env.local)
```bash
# Create .env.local in the project root
echo "VITE_API_URL=http://localhost:3001" > .env.local
```

### Production
Set the environment variable in your hosting platform:
```bash
VITE_API_URL=https://carpartssearcherback.onrender.com
```

## Environment Variables

### Required Variables

| Variable | Description | Development Default | Production Example |
|----------|-------------|-------------------|-------------------|
| `VITE_API_URL` | Backend API base URL | `http://localhost:3001` | `https://carpartssearcherback.onrender.com` |

### Optional Variables

| Variable | Description | Default | Options |
|----------|-------------|---------|---------|
| `VITE_LOCALE_DEFAULT` | Default UI language | `he` | `he`, `en` |
| `VITE_FEATURES` | Feature flags (comma-separated) | `""` | `debug-search,perf-monitoring` |

## API Endpoints Affected

All frontend API calls now derive from `VITE_API_URL`:

```
${VITE_API_URL}/api/gov/vehicle/:carNumber      # Israeli vehicle registry
${VITE_API_URL}/api/oem/extract                 # OEM part extraction  
${VITE_API_URL}/api/amazon/search               # Amazon marketplace
${VITE_API_URL}/api/ebay/search                 # eBay marketplace
${VITE_API_URL}/api/temu/search                 # Temu marketplace
${VITE_API_URL}/api/aliexpress/search           # AliExpress marketplace
${VITE_API_URL}/health                          # Health check endpoint
```

## Environment File Examples

### .env.local (Development)
```bash
# Backend API URL
VITE_API_URL=http://localhost:3001

# UI Configuration
VITE_LOCALE_DEFAULT=he

# Development features
VITE_FEATURES=debug-search,perf-monitoring
```

### .env.production
```bash
# Production Backend API URL
VITE_API_URL=https://carpartssearcherback.onrender.com

# UI Configuration
VITE_LOCALE_DEFAULT=he

# Minimal production features
VITE_FEATURES=
```

## Platform-Specific Setup

### Render.com
In your Render.com dashboard:
1. Go to your service settings
2. Add Environment Variable:
   - **Key**: `VITE_API_URL`
   - **Value**: `https://carpartssearcherback.onrender.com`

### Vercel
```bash
# Via CLI
vercel env add VITE_API_URL

# Via Dashboard
# Go to Project Settings > Environment Variables
# Add: VITE_API_URL = https://carpartssearcherback.onrender.com
```

### Netlify
```bash
# Via CLI
netlify env:set VITE_API_URL https://carpartssearcherback.onrender.com

# Via Dashboard  
# Go to Site Settings > Environment Variables
# Add: VITE_API_URL = https://carpartssearcherback.onrender.com
```

## Troubleshooting

### Build Fails with Missing VITE_API_URL
**Error**: `Missing required environment variable in production: VITE_API_URL`

**Solution**: Set `VITE_API_URL` in your build environment:
```bash
# Local build test
VITE_API_URL=https://carpartssearcherback.onrender.com npm run build

# Or create .env.local
echo "VITE_API_URL=https://carpartssearcherback.onrender.com" > .env.local
```

### API Calls Failing in Development
**Symptoms**: Network errors, 404s, CORS issues

**Check**: Ensure backend is running on the configured URL:
```bash
# Check if backend is responding
curl http://localhost:3001/health

# Check current config
grep VITE_API_URL .env.local
```

### Production API Calls to Wrong URL
**Symptoms**: Requests going to localhost in production

**Check**: Verify environment variable is set correctly:
```javascript
// In browser console
console.log('Backend Base:', window.__VITE_ENV__)
```

**Fix**: Ensure `VITE_API_URL` is set in your deployment platform.

## Testing Configuration

### Verify Environment Loading
In development, check the browser console for:
```
[ENV] backendBase: http://localhost:3001
🔧 Environment configuration loaded for development
```

### Network Tab Verification
1. Open browser Developer Tools
2. Go to Network tab
3. Perform a search
4. Verify requests go to: `https://carpartssearcherback.onrender.com/api/...`

### Health Check Test
Visit the health endpoint directly:
```bash
# Development
curl http://localhost:3001/health

# Production
curl https://carpartssearcherback.onrender.com/health
```

Expected response:
```json
{
  "ok": true,
  "services": {
    "amazon": "enabled",
    "ebay": "enabled",
    "temu": "enabled",
    "aliexpress": "enabled",
    "gov": "enabled"
  },
  "timestamp": "2025-09-23T14:41:08.215Z"
}
```

## Migration from Previous Setup

If upgrading from a previous configuration:

1. **Remove old variables** (if any):
   - `VITE_BACKEND_BASE`
   - `VITE_API_BASE_URL`

2. **Add new variable**:
   ```bash
   VITE_API_URL=https://carpartssearcherback.onrender.com
   ```

3. **Test the build**:
   ```bash
   npm run build
   npm run preview
   ```

## Security Notes

- ✅ `VITE_API_URL` is exposed to the client (safe for frontend)
- ✅ No API keys or secrets in frontend environment
- ✅ Backend handles all sensitive operations
- ⚠️ Never put database URLs or API keys in VITE_ variables

---

**Need Help?** Check the browser console for `[ENV] backendBase:` logs in development mode.
