# Search Improvements Documentation

This document describes the search enhancements implemented to improve marketplace API calls and user experience.

## Features Implemented

### 1. Search Input Hygiene 🧹

**Purpose**: Ensures marketplaces receive clean, ASCII English tokens for better search results.

**Key Components**:
- `buildCleanEnglishQuery()` - Converts Hebrew/mixed input to clean English
- Hebrew-to-English dictionary for common car parts
- Hebrew placeholder detection (`"הטקסט בעברית — English translation"`)
- Vehicle context integration (`Make Model Year part genuine`)

**Usage Example**:
```typescript
import { buildCleanEnglishQuery } from '../utils/searchHygiene';

const vehicleInfo = { manufacturer: 'Toyota', model: 'Corolla', year: 2018 };
const cleanQuery = buildCleanEnglishQuery('בלמים קדמיים', vehicleInfo);
// Result: "Toyota Corolla 2018 brakes genuine car part"
```

### 2. Debouncing & Single-Flight Protection ⏱️

**Purpose**: Prevents multiple concurrent searches and reduces API load.

**Features**:
- User input debounced to 300ms
- Single-flight protection prevents duplicate concurrent requests  
- Automatic request deduplication by search parameters

**Implementation**:
```typescript
// User searches are automatically debounced
const searchAll = useDebouncedCallback(executeSearch, 300);

// Platform searches use single-flight protection  
const singleFlight = new SingleFlight();
await singleFlight.execute(searchKey, () => performSearch());
```

### 3. Result Deduplication 🔗

**Purpose**: Removes duplicate products that slip past backend filtering.

**Deduplication Strategy**:
1. **Canonical URL** - Normalizes URLs by removing tracking parameters
2. **External ID** - Extracts product IDs (ASIN, eBay item ID, etc.)
3. **Title + Price** - Fuzzy matching for similar products

**Quality-Based Selection**:
- Prioritizes results by source (Amazon > AliExpress > eBay > Temu)
- Boosts OEM matches and high confidence results
- Preserves results with complete information (title, price, image)

### 4. Debug Logging 🔍

**Purpose**: Provides detailed search logging for debugging and optimization.

**Activation**: Set environment flag:
```bash
# Enable in development
VITE_FEATURES=debug-search npm run dev

# Or programmatically
FF_DEBUG_SEARCH=true
```

**Console Output Format**:
```
🔍 [SEARCH] AMAZON: "Toyota Corolla 2018 brake pads genuine car part" → 8 results [OEM enhanced] (1250ms)
🔍 [SEARCH] ALIEXPRESS: "Toyota Corolla 2018 brake pads auto parts" → 12 results [standard] (1100ms)
🔗 [DEDUP] Removed 3 duplicates (23 → 20)
📈 [SEARCH SUMMARY] 20 total results (2350ms)
  amazon: 8 results (40%)
  aliexpress: 12 results (60%)
  📊 Quality metrics:
    Images: 18/20 (90%)
    Prices: 20/20 (100%)
    OEM matches: 5/20 (25%)
```

## Usage Guide

### Enabling Search Debug Mode

1. **Development Environment**:
   ```bash
   # Start with debug logging
   VITE_FEATURES=debug-search npm run dev
   ```

2. **Runtime Toggle**:
   ```typescript
   import { isSearchDebugEnabled } from '../config/flags';
   
   if (isSearchDebugEnabled()) {
     console.log('Debug mode active');
   }
   ```

### Testing Search Improvements

1. **Hebrew Input Test**:
   - Enter Hebrew car part name: `בלמים קדמיים`
   - Expected: Clean English query sent to APIs
   - Console: Query transformation logged if debug enabled

2. **Placeholder Format Test**:
   - Enter: `שמן מנוע — engine oil`
   - Expected: "engine oil" extracted and used
   - Console: Translation process logged

3. **Debouncing Test**:
   - Type quickly in search box
   - Expected: Only final query triggers search
   - Console: Single search execution logged

4. **Deduplication Test**:
   - Search for common parts
   - Expected: No duplicate products in results
   - Console: Deduplication statistics if duplicates found

### Performance Monitoring

**Search Statistics**:
```typescript
import { searchDebugLogger } from '../utils/searchDebug';

// Get platform performance stats
const stats = searchDebugLogger.getPlatformStats();
console.log('Amazon average response time:', stats.amazon?.averageTime);
console.log('Error rates:', Object.entries(stats).map(([platform, data]) => 
  `${platform}: ${data.errorRate}%`
));
```

## Technical Implementation

### Search Flow Integration

```
User Input (Hebrew/English)
    ↓
Search Hygiene (ASCII English)
    ↓ 
Platform Optimization (per marketplace)
    ↓
Single-Flight Protection (duplicate prevention)
    ↓
API Call (clean query)
    ↓
Result Deduplication (quality-based)
    ↓
Debug Logging (if enabled)
    ↓
UI Display
```

### File Structure

```
src/utils/
├── searchHygiene.ts     # Input cleaning and translation
├── debounce.ts          # Debouncing and single-flight utilities
├── resultDeduplication.ts # Duplicate removal logic
└── searchDebug.ts       # Debug logging system

src/features/search-flow/hooks/
├── usePlatformSearch.ts # Enhanced with all improvements
└── usePartSelection.ts  # Debounced search triggers

src/config/
└── flags.ts            # FF_DEBUG_SEARCH feature flag
```

## Acceptance Criteria ✅

- **✅ ASCII Queries**: Amazon/AliExpress receive clean English search strings
- **✅ Fewer Duplicates**: UI shows deduplicated results with quality ranking
- **✅ Single Execution**: One search per submit, no concurrent duplicates  
- **✅ Debug Console**: Per-provider counts and performance metrics when enabled
- **✅ OEM Compatibility**: Current behavior preserved - searches proceed even without OEM

## Future Enhancements

1. **Advanced Translation**: Machine translation for complex Hebrew phrases
2. **Smart Caching**: Cache translated queries to reduce processing
3. **Analytics Integration**: Send search performance metrics to monitoring service
4. **A/B Testing**: Compare search success rates with/without improvements

---

**Note**: All improvements are backward compatible and don't affect existing functionality when debug mode is disabled.
