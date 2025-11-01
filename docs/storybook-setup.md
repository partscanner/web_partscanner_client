# Storybook Setup for ResultCard Stories

## Installation

To view the ResultCard stories, install Storybook:

```bash
npx storybook@latest init
```

Follow the prompts and select:
- Framework: React
- Language: TypeScript
- Vite builder (recommended, as project uses Vite)

## Stories Location

Stories are located at:
```
src/features/search-flow/components/ResultCard.stories.tsx
```

## Required Setup

After installation, update `.storybook/main.ts` to include:

```typescript
import type { StorybookConfig } from '@storybook/react-vite';

const config: StorybookConfig = {
  stories: ['../src/**/*.stories.@(js|jsx|ts|tsx|mdx)'],
  addons: [
    '@storybook/addon-essentials',
    '@storybook/addon-interactions',
    '@storybook/addon-a11y',
  ],
  framework: {
    name: '@storybook/react-vite',
    options: {},
  },
};

export default config;
```

## i18n Provider Setup

You may need to wrap stories with your i18n provider. Update `ResultCard.stories.tsx` with:

```tsx
import { I18nextProvider } from 'react-i18next';
import i18n from '../../../i18n/config';

const I18nWrapper = ({ children }: { children: React.ReactNode }) => (
  <I18nextProvider i18n={i18n}>
    {children}
  </I18nextProvider>
);
```

## Running Storybook

```bash
npm run storybook
```

Then open `http://localhost:6006` in your browser.

## Available Stories

1. **WithConditionNew** - Emerald green ribbon for "new" products
2. **WithConditionUsed** - Gray ribbon for "used" products
3. **WithConditionRefurbished** - Teal ribbon for "refurbished" products
4. **WithConditionOpenBox** - Amber ribbon for "open-box" products
5. **WithConditionForParts** - Red ribbon for "for-parts" products
6. **WithConditionLongValue** - Demonstrates truncation behavior
7. **WithoutCondition** - No ribbon when condition is absent
8. **AllConditionVariants** - Grid view of all variants
9. **WithInstallationButton** - Card with installation button
10. **DifferentMarketplaces** - Ribbon consistency across marketplaces

