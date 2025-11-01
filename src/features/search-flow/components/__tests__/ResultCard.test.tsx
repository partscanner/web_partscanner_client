/**
 * ResultCard Component Tests
 * Tests the condition ribbon rendering and visibility
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import i18n from '../../../../i18n/config';
import ResultCard from '../ResultCard';
import type { MarketplaceItem } from '../../../../services/platform-search/types';

// Mock window.open is handled in test setup

describe('ResultCard - Condition Chip', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const createMockItem = (condition?: string | null): MarketplaceItem => ({
    url: 'https://example.com/product',
    title: 'Test Product',
    price: '$99.99',
    currency: 'USD',
    source: 'amazon',
    id: 'test-123',
    image: 'https://example.com/image.jpg',
    ...(condition !== undefined && { condition })
  });

  it('should render condition chip when condition is present', () => {
    const item = createMockItem('new');
    const { container } = render(
      <I18nextProvider i18n={i18n}>
        <ResultCard item={item} reqId="req-123" />
      </I18nextProvider>
    );

    // Find the condition chip by its aria-label (should find desktop version)
    const conditionChips = screen.getAllByLabelText(/product condition: new/i);
    expect(conditionChips.length).toBeGreaterThan(0);
    
    const desktopChip = conditionChips.find(chip => chip.className.includes('hidden sm:flex'));
    expect(desktopChip).toBeInTheDocument();
    expect(desktopChip).toHaveTextContent('new');
    
    // Verify it has proper styling classes (chip with glass effect)
    expect(desktopChip).toHaveClass('condition-chip', 'text-xs', 'font-medium', 'text-white', 'rounded-full', 'backdrop-blur-sm');
    
    // Verify it's positioned correctly on image (absolute, top-left corner)
    expect(desktopChip).toHaveClass('absolute', 'top-4', 'start-4', 'z-10');
  });

  it('should include icon in condition chip', () => {
    const item = createMockItem('new');
    render(
      <I18nextProvider i18n={i18n}>
        <ResultCard item={item} reqId="req-123" />
      </I18nextProvider>
    );

    const conditionChips = screen.getAllByLabelText(/product condition: new/i);
    const desktopChip = conditionChips.find(chip => chip.className.includes('hidden sm:flex'));
    
    // Verify icon is present (CheckCircle2 for "new")
    const icon = desktopChip?.querySelector('svg');
    expect(icon).toBeInTheDocument();
    expect(icon).toHaveClass('w-3.5', 'h-3.5');
  });

  it('should apply correct color for new condition', () => {
    const item = createMockItem('new');
    const { container } = render(
      <I18nextProvider i18n={i18n}>
        <ResultCard item={item} reqId="req-123" />
      </I18nextProvider>
    );

    const conditionChips = screen.getAllByLabelText(/product condition: new/i);
    const desktopChip = conditionChips.find(chip => chip.className.includes('hidden sm:flex'));
    expect(desktopChip?.className).toContain('bg-emerald-500/90');
  });

  it('should apply correct color for used condition', () => {
    const item = createMockItem('used');
    render(
      <I18nextProvider i18n={i18n}>
        <ResultCard item={item} reqId="req-123" />
      </I18nextProvider>
    );

    const conditionChips = screen.getAllByLabelText(/product condition: used/i);
    const desktopChip = conditionChips.find(chip => chip.className.includes('hidden sm:flex'));
    expect(desktopChip?.className).toContain('bg-gray-700/90');
  });

  it('should apply correct color for refurbished condition', () => {
    const item = createMockItem('refurbished');
    render(
      <I18nextProvider i18n={i18n}>
        <ResultCard item={item} reqId="req-123" />
      </I18nextProvider>
    );

    const conditionChips = screen.getAllByLabelText(/product condition: refurbished/i);
    const desktopChip = conditionChips.find(chip => chip.className.includes('hidden sm:flex'));
    expect(desktopChip?.className).toContain('bg-teal-500/90');
  });

  it('should apply correct color for open-box condition', () => {
    const item = createMockItem('open-box');
    render(
      <I18nextProvider i18n={i18n}>
        <ResultCard item={item} reqId="req-123" />
      </I18nextProvider>
    );

    const conditionChips = screen.getAllByLabelText(/product condition: open-box/i);
    const desktopChip = conditionChips.find(chip => chip.className.includes('hidden sm:flex'));
    expect(desktopChip?.className).toContain('bg-amber-500/90');
  });

  it('should apply correct color for for-parts condition', () => {
    const item = createMockItem('for-parts');
    render(
      <I18nextProvider i18n={i18n}>
        <ResultCard item={item} reqId="req-123" />
      </I18nextProvider>
    );

    const conditionChips = screen.getAllByLabelText(/product condition: for-parts/i);
    const desktopChip = conditionChips.find(chip => chip.className.includes('hidden sm:flex'));
    expect(desktopChip?.className).toContain('bg-red-500/90');
  });

  it('should apply default color for unknown condition', () => {
    const item = createMockItem('custom-condition');
    render(
      <I18nextProvider i18n={i18n}>
        <ResultCard item={item} reqId="req-123" />
      </I18nextProvider>
    );

    const conditionChips = screen.getAllByLabelText(/product condition: custom-condition/i);
    const desktopChip = conditionChips.find(chip => chip.className.includes('hidden sm:flex'));
    expect(desktopChip?.className).toContain('bg-gray-600/90');
  });

  it('should not render condition chip when condition is null', () => {
    const item = createMockItem(null);
    render(
      <I18nextProvider i18n={i18n}>
        <ResultCard item={item} reqId="req-123" />
      </I18nextProvider>
    );

    const conditionChip = screen.queryByLabelText(/product condition/i);
    expect(conditionChip).not.toBeInTheDocument();
  });

  it('should not render condition chip when condition is undefined', () => {
    const item = createMockItem();
    render(
      <I18nextProvider i18n={i18n}>
        <ResultCard item={item} reqId="req-123" />
      </I18nextProvider>
    );

    const conditionChip = screen.queryByLabelText(/product condition/i);
    expect(conditionChip).not.toBeInTheDocument();
  });

  it('should not render condition chip when condition is empty string', () => {
    const item = createMockItem('');
    render(
      <I18nextProvider i18n={i18n}>
        <ResultCard item={item} reqId="req-123" />
      </I18nextProvider>
    );

    const conditionChip = screen.queryByLabelText(/product condition/i);
    expect(conditionChip).not.toBeInTheDocument();
  });

  it('should render condition chip with different condition values', () => {
    const conditions = ['new', 'used', 'refurbished', 'open-box', 'for-parts'];
    
    conditions.forEach(condition => {
      const item = createMockItem(condition);
      const { unmount } = render(
        <I18nextProvider i18n={i18n}>
          <ResultCard item={item} reqId="req-123" />
        </I18nextProvider>
      );

      const conditionChips = screen.getAllByLabelText(new RegExp(`product condition: ${condition}`, 'i'));
      expect(conditionChips.length).toBeGreaterThan(0);
      expect(conditionChips[0]).toHaveTextContent(condition);
      
      unmount();
    });
  });

  it('should truncate long condition values without breaking layout', () => {
    const longCondition = 'very long condition name that should truncate gracefully';
    const item = createMockItem(longCondition);
    
    render(
      <I18nextProvider i18n={i18n}>
        <ResultCard item={item} reqId="req-123" />
      </I18nextProvider>
    );

    const conditionChips = screen.getAllByLabelText(new RegExp(`product condition: ${longCondition}`, 'i'));
    const desktopChip = conditionChips.find(chip => chip.className.includes('hidden sm:flex'));
    expect(desktopChip).toBeInTheDocument();
    
    // Verify truncation classes are present on the text span
    const textSpan = desktopChip?.querySelector('span.truncate');
    expect(textSpan).toBeTruthy();
    expect(textSpan?.className).toContain('truncate');
    
    // Verify title attribute shows full text for accessibility
    expect(desktopChip).toHaveAttribute('title', longCondition);
  });

  it('should position chip on image top-left corner (desktop)', () => {
    const item = createMockItem('new');
    render(
      <I18nextProvider i18n={i18n}>
        <ResultCard item={item} reqId="req-123" />
      </I18nextProvider>
    );

    const conditionChips = screen.getAllByLabelText(/product condition: new/i);
    const desktopChip = conditionChips.find(chip => chip.className.includes('hidden sm:flex'));
    
    // Chip should be positioned on image (top-4 start-4), top-left corner
    expect(desktopChip).toHaveClass('absolute', 'top-4', 'start-4');
    expect(desktopChip).toHaveClass('z-10'); // Above image
  });

  it('should render mobile chip below image when condition is present', () => {
    const item = createMockItem('new');
    const { container } = render(
      <I18nextProvider i18n={i18n}>
        <ResultCard item={item} reqId="req-123" />
      </I18nextProvider>
    );

    const conditionChips = screen.getAllByLabelText(/product condition: new/i);
    // Mobile chip should be the one that's not hidden on small screens
    const mobileChip = conditionChips.find(chip => {
      const parent = chip.parentElement;
      return parent && parent.className.includes('flex sm:hidden');
    });
    
    expect(mobileChip).toBeDefined();
    expect(mobileChip).toBeInTheDocument();
    expect(mobileChip).toHaveTextContent('new');
  });

  it('should maintain accessibility with proper aria-label and role', () => {
    const item = createMockItem('used');
    render(
      <I18nextProvider i18n={i18n}>
        <ResultCard item={item} reqId="req-123" />
      </I18nextProvider>
    );

    const conditionChips = screen.getAllByLabelText('Product condition: used');
    expect(conditionChips.length).toBeGreaterThan(0);
    expect(conditionChips[0]).toHaveAccessibleName('Product condition: used');
    expect(conditionChips[0]).toHaveAttribute('role', 'status');
  });

  it('should have glass effect with backdrop blur', () => {
    const item = createMockItem('new');
    render(
      <I18nextProvider i18n={i18n}>
        <ResultCard item={item} reqId="req-123" />
      </I18nextProvider>
    );

    const conditionChips = screen.getAllByLabelText(/product condition: new/i);
    const desktopChip = conditionChips.find(chip => chip.className.includes('hidden sm:flex'));
    
    expect(desktopChip).toHaveClass('backdrop-blur-sm');
    expect(desktopChip).toHaveClass('rounded-full');
  });
});

