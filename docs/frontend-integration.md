# Frontend-Backend API Integration

## Marketplace Search API

### POST /api/marketplaces

**Description**: Aggregated marketplace search endpoint that handles all provider orchestration, VIN privacy, and result normalization in the backend.

**URL**: `POST {ENV.apiBase}/api/marketplaces`

**Headers**:
```
Content-Type: application/json
```

**Request Body**:
```json
{
  "maker": "KIA",
  "model": "SPORTAGE",
  "year": 2017,
  "subModel": "EX", // optional
  "engine": "G4FJ", // optional
  "userQuery": "brakes"
}
```

**Important**: VIN is NEVER included in the request payload for privacy reasons.

**Response (200 OK)**:
```json
{
  "cleanSearch": "KIA SPORTAGE 2017 brakes G4FJ",
  "translated": "brakes", // optional translation info
  "results": {
    "amazon": [
      {
        "url": "https://amazon.com/product123",
        "title": "KIA Sportage Brake Pads",
        "image": "https://amazon.com/image123.jpg",
        "priceValue": 99.9,
        "currency": "USD",
        "source": "amazon",
        "priceDisplay": "$99.90",
        "sellerName": "Auto Parts Store",
        "sellerRating": 4.5,
        "condition": "new",
        "shippingCost": 0,
        "deliveryEstimate": "2-3 days"
      }
    ],
    "ebay": [
      {
        "url": "https://ebay.com/itm/456",
        "title": "Compatible Brake Pads Sportage",
        "image": "https://ebay.com/image456.jpg",
        "priceValue": 75.0,
        "currency": "USD",
        "source": "ebay"
      }
    ],
    "temu": [],
    "aliexpress": [],
    "madeinchina": [
      {
        "url": "https://made-in-china.com/product789",
        "title": "OEM Quality Brake Pads",
        "image": "https://made-in-china.com/image789.jpg",
        "priceValue": 65.0,
        "currency": "USD",
        "source": "madeinchina"
      }
    ]
  }
}
```

**Error Response (400 Bad Request)**:
```json
{
  "error": "Invalid request",
  "message": "Missing required field: userQuery"
}
```

**Error Response (500 Internal Server Error)**:
```json
{
  "error": "Internal server error",
  "message": "Marketplace service unavailable"
}
```

## Frontend Implementation Notes

### Required Fields
- All results MUST include a `url` field for product navigation
- `source` field indicates the provider (amazon, ebay, temu, aliexpress, madeinchina)
- Frontend filters out results without valid URLs

### Privacy Requirements
- VIN is NEVER sent to this endpoint
- VIN is NEVER forwarded to any marketplace provider
- Backend handles all VIN-related logic internally

### Clean Search
- `cleanSearch` is always in English
- Backend handles translation and normalization
- Frontend uses cleanSearch as-is for display purposes

### Provider Management
- Backend determines which providers are enabled/disabled
- Frontend receives results only from enabled providers
- Empty arrays indicate no results from that provider

### URL Navigation
- Frontend opens product URLs in new tabs
- Uses `target="_blank"` and `rel="noopener noreferrer"`
- Button disabled if `url` field is missing or empty

### Debug Logging (Development Only)
```javascript
console.log(`[FE] provider=amazon items=5 url0=https://amazon.com/... url1=https://amazon.com/...`);
```

## Migration from Legacy API

**Before (Multiple Endpoints)**:
```javascript
// Old approach - multiple API calls
await fetch('/api/amazon/search?searchClean=brakes&make=KIA&model=SPORTAGE&year=2017');
await fetch('/api/ebay/search?searchClean=brakes&make=KIA&model=SPORTAGE&year=2017');
await fetch('/api/temu/search?searchClean=brakes&make=KIA&model=SPORTAGE&year=2017');
// ... etc for each provider
```

**After (Single Aggregated Endpoint)**:
```javascript
// New approach - single API call
await fetch('/api/marketplaces', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    maker: 'KIA',
    model: 'SPORTAGE', 
    year: 2017,
    userQuery: 'brakes'
    // VIN is NEVER included
  })
});
```

## Testing

### E2E Test Scenarios
1. **Basic Search**: Verify single API call with correct payload
2. **Hebrew Input**: Test translation handling through aggregated endpoint
3. **VIN Privacy**: Assert VIN never appears in network requests
4. **URL Navigation**: Verify all results have valid URLs and open correctly
5. **Error Handling**: Test graceful failure when marketplace service unavailable
6. **Debug Logging**: Verify development logging format in console

### Network Inspection
- Only one POST request to `/api/marketplaces` should be made per search
- Request payload should never contain `vin` field
- Response should contain results from all enabled providers
- All results should have valid `url` fields
