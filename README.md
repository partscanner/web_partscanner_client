# 🚗 Car Parts Searcher

A production-ready React application for searching and comparing car parts across multiple marketplaces (Amazon, eBay, Temu) with intelligent OEM matching and AI-powered vetting.

![Build Status](https://github.com/your-org/carPartsSearcher/workflows/CI/badge.svg)
![Coverage](https://img.shields.io/badge/coverage-85%25-brightgreen)
![Accessibility](https://img.shields.io/badge/a11y-WCAG%202.1%20AA-brightgreen)

## ✨ Features

- **🔍 Multi-Platform Search**: Simultaneously search Amazon, eBay, and Temu
- **🤖 AI-Powered Vetting**: OpenAI integration for part compatibility validation  
- **🚙 Government Integration**: Connected to Israel's official vehicle registry
- **♿ Accessibility First**: WCAG 2.1 AA compliance with screen reader support
- **🌍 Internationalization**: Hebrew/English with RTL support
- **📱 Progressive Web App**: Offline-ready with performance monitoring
- **🔒 Privacy-First**: VIN protection and PII sanitization

## 🚀 Quick Start

### Prerequisites

- **Node.js**: 18.x or 20.x
- **npm**: 8.x or higher
- **Backend Service**: Car parts search API running on port 3001

### Installation & Setup

1. **Clone and Install**
   ```bash
   git clone <repository-url>
   cd carPartsSearcher
   npm install
   ```

2. **Environment Configuration**
   ```bash
   # Copy environment template (if available)
   cp .env.example .env.local
   
   # Or create your own .env.local
   echo "VITE_BACKEND_BASE=http://localhost:3001" > .env.local
   echo "VITE_LOCALE_DEFAULT=he" >> .env.local
   ```

3. **Start Development**
   ```bash
   # Start backend (separate terminal)
   npm run start-server
   
   # Start frontend (main terminal)
   npm run dev
   ```

4. **Open Application**
   - Frontend: [http://localhost:5173](http://localhost:5173)
   - Backend: [http://localhost:3001](http://localhost:3001)

## 📚 Environment Variables

### Required Variables

| Variable | Default | Description | Example |
|----------|---------|-------------|---------|
| **VITE_BACKEND_BASE** | `http://localhost:3001` | Backend API base URL | `https://api.carparts.com` |

### Optional Configuration

| Variable | Default | Description | Options |
|----------|---------|-------------|---------|
| **VITE_LOCALE_DEFAULT** | `he` | Default UI language | `he`, `en` |
| **VITE_FEATURES** | `""` | Feature flags (comma-separated) | `perf-monitoring,a11y-audit` |

### Feature Flags

| Flag | Default | Environment | Description |
|------|---------|-------------|-------------|
| **FF_A11Y_AUDIT** | `false` | Dev only | Enable accessibility debugging |
| **FF_PERF_MONITORING** | `dev:true, prod:false` | All | Performance monitoring hooks |
| **FF_MOCK_MARKETPLACES** | `false` | All | Use mock marketplace data |

## 🛠️ Development Scripts

### Core Development
```bash
npm run dev              # Start dev server with HMR
npm run build            # Production build
npm run preview          # Preview production build locally
npm start                # Serve production build (port 5173)
npm run start-server     # Start backend API server (port 3001)
```

### Code Quality
```bash
npm run lint             # ESLint code analysis
npm run typecheck        # TypeScript type checking
npm test                 # Run all tests in watch mode
npm run test:run         # Run tests once (CI mode)
npm run test:coverage    # Generate coverage report
```

### Performance & Quality Assurance
```bash
npm run analyze          # Bundle size analysis
npm run test:lhci        # Lighthouse CI performance audit
npm run test:a11y:smoke  # Accessibility smoke tests
npm run smoke:frontend   # Frontend smoke tests
```

### Production Health Checks
```bash
npm run build && npm run preview     # Full production simulation
npm run smoke:frontend               # Verify dev server health
npm run test:lhci                    # Performance benchmarks
```

## 🏗️ Architecture Overview

### Directory Structure

```
src/
├── app/                 # Application shell (App.tsx, HealthGate.tsx)
├── features/            # Feature-based organization
│   └── search-flow/     # Main search functionality
│       ├── components/  # Feature-specific UI components
│       ├── context/     # State management (SearchProvider, reducer)
│       ├── hooks/       # Business logic hooks
│       └── steps/       # Step components (<80 lines each)
├── services/            # API clients (framework-agnostic)
│   ├── vehicle/         # Israeli government registry
│   ├── oem/             # OEM part extraction
│   ├── platform-search/ # Multi-marketplace orchestration
│   ├── amazon/          # Amazon marketplace client
│   ├── ebay/            # eBay marketplace client
│   └── temu/            # Temu marketplace client
├── config/              # Configuration management
│   ├── env.ts          # Environment variables
│   └── flags.ts        # Feature flags
├── i18n/               # Internationalization
│   ├── config.ts       # i18n setup
│   └── locales/        # Translation files (he.json, en.json)
├── hooks/              # Shared React hooks
├── ui/                 # Reusable UI components
├── utils/              # Utility functions
└── test/               # Test utilities and fixtures
```

### Core Principles

- **🏛️ Manager-First Pattern**: Business logic in services, orchestration in hooks
- **🎯 Component Responsibility**: UI components ≤80 lines, single responsibility
- **🔄 Pure State Management**: Reducers without side effects
- **🌍 i18n-First**: All user-facing text through translation keys
- **♿ Accessibility-First**: WCAG 2.1 AA compliance built-in
- **🔒 Privacy-First**: No PII in logs, VIN protection, data sanitization

## 🎣 Available Hooks

### Business Logic Hooks
```typescript
// Vehicle information management
const { validate, fetchInfo, format } = useVehicle();

// OEM part number extraction
const { findOEM } = useOEM();

// Multi-platform part search
const { searchAllPlatforms, sortResults } = usePlatformSearch();

// Step orchestration hooks
const { /* ... */ } = usePartSelection();
const { /* ... */ } = useResults();  
const { /* ... */ } = useInstallation();
```

### Technical Hooks
```typescript
// Performance monitoring (dev only)
const { renderCount, avgRenderTime } = usePerformanceMonitor('ComponentName');

// Feature flag access
const showDebugInfo = useFeatureFlag('a11y-audit');
const enablePerfMonitoring = useFeatureFlag('perf-monitoring');
```

## 🌍 Internationalization

### Adding New Languages
1. Create locale file: `src/i18n/locales/[lang].json`
2. Update `src/i18n/config.ts` to include new language
3. Add language option to UI language selector

### Translation Key Structure
```json
{
  "vehicle": {
    "input": { "title": "What's your vehicle number?" }
  },
  "parts": {
    "selection": { "title": "Which part are you looking for?" }
  },
  "results": {
    "searchResults": "Search Results",
    "noResultsMessage": "Try different keywords"
  },
  "installation": {
    "title": "Select Installation Service"
  },
  "common": {
    "loading": "Loading...",
    "error": "Error",
    "retry": "Try Again"
  }
}
```

### Usage in Components
```typescript
import { useTranslation } from 'react-i18next';

function MyComponent() {
  const { t } = useTranslation();
  return <h1>{t('vehicle.input.title')}</h1>;
}
```

## ♿ Accessibility Features

### Built-in Compliance
- **Semantic HTML**: Proper heading hierarchy, landmarks, form labels
- **Keyboard Navigation**: Full keyboard accessibility with focus management
- **Screen Reader Support**: ARIA labels, live regions, descriptive text
- **Color Contrast**: WCAG AA compliant color ratios
- **RTL Support**: Proper right-to-left layout for Hebrew

### Testing Accessibility
```bash
# Run accessibility smoke tests
npm run test:a11y:smoke

# Enable a11y debugging in development
echo "VITE_FEATURES=a11y-audit" >> .env.local
npm run dev
```

## 🔒 Security & Privacy

### Data Protection
- **VIN Privacy**: VINs never stored in localStorage or logs
- **PII Sanitization**: Automatic redaction in logs and error reports
- **Secure API Calls**: All external APIs proxied through backend
- **Input Validation**: Comprehensive validation on all user inputs

### Environment Security
```bash
# Production environment checklist
✅ VITE_* variables only (client-safe)
✅ API keys in backend only (never exposed)
✅ Source maps disabled in production
✅ Debug logging disabled in production
✅ Health checks with timeout
```

## 📊 Testing Strategy

### Unit Tests (Vitest + React Testing Library)
```bash
npm test                 # Watch mode
npm run test:coverage    # Coverage report (85% minimum)
```

### Integration Tests
- **Hook Testing**: Custom hooks with mocked services
- **Reducer Testing**: Pure function behavior validation
- **Component Integration**: Props, callbacks, error states

### End-to-End Testing
```bash
npm run smoke:frontend   # Basic smoke tests
npm run test:a11y:smoke  # Accessibility compliance
npm run test:lhci        # Performance benchmarks
```

### Coverage Requirements
- **Global Minimum**: 85%
- **New Code**: 90%+
- **Critical Paths**: 95%+ (hooks, reducers, API clients)

## 🚀 Deployment

### Production Build
```bash
# Build with optimizations
npm run build

# Verify build
npm run preview
npm run smoke:frontend

# Quality checks
npm run test:lhci
npm run test:coverage
```

### Build Optimization Features
- **Vendor Chunk Splitting**: React, i18n, icons in separate bundles
- **Code Splitting**: Installation step lazy-loaded
- **Tree Shaking**: Unused code eliminated
- **Minification**: Terser with ES2020 target
- **Source Maps**: Development only (security)

### Environment Setup
```bash
# Production environment
VITE_BACKEND_BASE=https://api.yoursite.com
VITE_LOCALE_DEFAULT=he
VITE_FEATURES=""

# Staging environment  
VITE_BACKEND_BASE=https://staging-api.yoursite.com
VITE_FEATURES="perf-monitoring"
```

## 🤖 CI/CD Pipeline

### GitHub Actions Workflow
```yaml
# Automated on: push, pull_request
✅ Node.js 18.x & 20.x matrix
✅ TypeScript type checking
✅ Production build validation
✅ Unit test execution
✅ Coverage enforcement (≥85%)
✅ Accessibility smoke tests
✅ Lighthouse performance audits
✅ Frontend smoke tests
```

### Quality Gates
- **Type Safety**: Zero TypeScript errors
- **Test Coverage**: 85% minimum global coverage
- **Performance**: Lighthouse score thresholds (85% perf, 95% a11y)
- **Accessibility**: axe-core WCAG 2.1 AA compliance
- **Build Success**: Clean production build without warnings

### Branch Strategy
- **main**: Production-ready code, full CI pipeline
- **develop**: Integration branch, all tests required
- **feature/***: Feature branches, unit tests + type checking

## 🔧 Troubleshooting

### Common Issues

#### Development Server Won't Start
```bash
# Check port availability
lsof -i :5173
kill -9 <PID>

# Clear Vite cache
rm -rf node_modules/.vite
npm run dev
```

#### Backend Connection Issues
```bash
# Verify backend is running
curl http://localhost:3001/health

# Check environment variable
echo $VITE_BACKEND_BASE

# Restart with clean state
npm run start-server
```

#### Build Failures
```bash
# Clear all caches
rm -rf node_modules/.vite dist
npm ci
npm run build
```

#### Test Failures
```bash
# Run specific test
npm test -- VehicleInput.test.tsx

# Debug with verbose output
npm test -- --reporter=verbose

# Clear test cache
npm test -- --clearCache
```

### Performance Issues
```bash
# Analyze bundle size
npm run analyze

# Profile component renders
VITE_FEATURES=perf-monitoring npm run dev

# Check lighthouse scores
npm run test:lhci
```

## 📈 Monitoring & Analytics

### Built-in Monitoring
- **Performance Hooks**: Render count and timing tracking (dev mode)
- **Error Boundaries**: Component error capture and recovery
- **Health Checks**: Backend availability monitoring
- **Bundle Analysis**: Automated size tracking in CI

### Custom Monitoring
```typescript
// Add to components for tracking
const { renderCount, avgRenderTime } = usePerformanceMonitor('MyComponent');

// Health gate monitoring
<HealthGate 
  healthEndpoint="/health"
  timeout={5000}
  retryAttempts={3}
/>
```

## 🤝 Contributing

### Development Setup
1. Fork repository and create feature branch
2. Install dependencies: `npm install`
3. Create `.env.local` with required variables
4. Run tests: `npm test`
5. Start development: `npm run dev`

### Code Standards
- **TypeScript**: Strict mode enabled, no `any` types
- **Components**: ≤80 lines, single responsibility
- **Hooks**: Framework-agnostic business logic
- **Testing**: Unit tests required for new features
- **i18n**: All user text via translation keys
- **A11y**: WCAG 2.1 AA compliance required

### Pull Request Checklist
- [ ] All tests pass (`npm run test:run`)
- [ ] Coverage ≥85% maintained (`npm run test:coverage`)
- [ ] TypeScript builds cleanly (`npm run typecheck`)
- [ ] Accessibility tests pass (`npm run test:a11y:smoke`)
- [ ] Production build successful (`npm run build`)
- [ ] No new ESLint errors (`npm run lint`)

## 📄 License

MIT License - see [LICENSE](LICENSE) for details.

## 🆘 Support

- **Documentation**: Check `/docs/frontend-phases/` for detailed guides
- **Issues**: GitHub Issues for bug reports
- **Discussions**: GitHub Discussions for questions
- **Wiki**: Architecture decisions and patterns

---

**Made with ❤️ for the automotive community** | **Accessibility-first** | **Privacy-focused** | **Performance-optimized**
