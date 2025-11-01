/**
 * ResultCard Component Stories - Image Overlay Chip (Concept C)
 * 
 * Note: Storybook must be installed and configured before these stories will work.
 * 
 * To install Storybook:
 * npx storybook@latest init
 * 
 * Stories demonstrate:
 * - All condition variants (new, used, refurbished, open-box, for-parts)
 * - Long condition values (truncation)
 * - Cards without condition (chip should not render)
 * - Floating chip with icons and glass effect
 * - Responsive behavior (desktop: on image, mobile: below image)
 */

import type { Meta, StoryObj } from '@storybook/react';
import ResultCard from './ResultCard';
import type { MarketplaceItem } from '../../../services/platform-search/types';

// Mock I18n provider wrapper for stories
const I18nWrapper = ({ children }: { children: React.ReactNode }) => {
  // In actual Storybook setup, wrap with your i18n provider
  return <>{children}</>;
};

const meta: Meta<typeof ResultCard> = {
  title: 'Features/SearchFlow/ResultCard',
  component: ResultCard,
  decorators: [
    (Story) => (
      <I18nWrapper>
        <div className="max-w-sm mx-auto p-4">
          <Story />
        </div>
      </I18nWrapper>
    ),
  ],
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: 'Product result card with condition chip overlay. Chip floats on image (top-left) on desktop, relocates below image on mobile. Features glass effect with backdrop blur, icons, and semantic colors.',
      },
    },
  },
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof ResultCard>;

// Base mock item for reuse
const createMockItem = (condition?: string | null): MarketplaceItem => ({
  url: 'https://example.com/product',
  title: 'Genuine OEM Brake Pad Set - Front Disc Brakes',
  price: '$89.99',
  currency: 'USD',
  source: 'amazon',
  id: 'test-123',
  image: 'https://via.placeholder.com/400x300?text=Brake+Pads',
  condition: condition || undefined,
});

// Story: With Condition - New (Success/Green)
export const WithConditionNew: Story = {
  args: {
    item: createMockItem('new'),
    reqId: 'req-story-001',
  },
  parameters: {
    docs: {
      description: {
        story: 'Product with "new" condition displays emerald green chip with CheckCircle2 icon floating on image (top-left).',
      },
    },
  },
};

// Story: With Condition - Used (Neutral/Gray)
export const WithConditionUsed: Story = {
  args: {
    item: createMockItem('used'),
    reqId: 'req-story-002',
  },
  parameters: {
    docs: {
      description: {
        story: 'Product with "used" condition displays gray chip with Package icon.',
      },
    },
  },
};

// Story: With Condition - Refurbished (Info/Teal)
export const WithConditionRefurbished: Story = {
  args: {
    item: createMockItem('refurbished'),
    reqId: 'req-story-003',
  },
  parameters: {
    docs: {
      description: {
        story: 'Product with "refurbished" condition displays teal chip with RefreshCw icon.',
      },
    },
  },
};

// Story: With Condition - Open Box (Warning/Amber)
export const WithConditionOpenBox: Story = {
  args: {
    item: createMockItem('open-box'),
    reqId: 'req-story-004',
  },
  parameters: {
    docs: {
      description: {
        story: 'Product with "open-box" condition displays amber chip with Box icon.',
      },
    },
  },
};

// Story: With Condition - For Parts (Danger/Red)
export const WithConditionForParts: Story = {
  args: {
    item: createMockItem('for-parts'),
    reqId: 'req-story-005',
  },
  parameters: {
    docs: {
      description: {
        story: 'Product with "for-parts" condition displays red chip with Wrench icon.',
      },
    },
  },
};

// Story: With Condition - Long Value (Truncation)
export const WithConditionLongValue: Story = {
  args: {
    item: createMockItem('very long condition name that should truncate gracefully'),
    reqId: 'req-story-006',
  },
  parameters: {
    docs: {
      description: {
        story: 'Long condition values truncate with ellipsis. Full text available in title attribute.',
      },
    },
  },
};

// Story: Without Condition
export const WithoutCondition: Story = {
  args: {
    item: createMockItem(null),
    reqId: 'req-story-007',
  },
  parameters: {
    docs: {
      description: {
        story: 'Product without condition - no chip is rendered.',
      },
    },
  },
};

// Story: All Condition Variants (Grid View)
export const AllConditionVariants: Story = {
  render: () => (
    <div className="grid grid-cols-2 gap-4 max-w-4xl">
      <ResultCard item={createMockItem('new')} reqId="req-variant-1" />
      <ResultCard item={createMockItem('used')} reqId="req-variant-2" />
      <ResultCard item={createMockItem('refurbished')} reqId="req-variant-3" />
      <ResultCard item={createMockItem('open-box')} reqId="req-variant-4" />
      <ResultCard item={createMockItem('for-parts')} reqId="req-variant-5" />
      <ResultCard item={createMockItem(null)} reqId="req-variant-6" />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: 'Grid view showing all condition variants side by side for comparison.',
      },
    },
  },
};

// Story: With Installation Button
export const WithInstallationButton: Story = {
  args: {
    item: createMockItem('new'),
    reqId: 'req-story-008',
    onInstallationClick: () => {
      console.log('Installation clicked');
    },
  },
  parameters: {
    docs: {
      description: {
        story: 'Card with installation button enabled. Condition ribbon remains visible.',
      },
    },
  },
};

// Story: Different Marketplaces
export const DifferentMarketplaces: Story = {
  render: () => (
    <div className="grid grid-cols-2 gap-4 max-w-4xl">
      <ResultCard 
        item={{ ...createMockItem('new'), source: 'amazon' }} 
        reqId="req-marketplace-1" 
      />
      <ResultCard 
        item={{ ...createMockItem('used'), source: 'ebay' }} 
        reqId="req-marketplace-2" 
      />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: 'Ribbon displays consistently across different marketplace sources.',
      },
    },
  },
};

