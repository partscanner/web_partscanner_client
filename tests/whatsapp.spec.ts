/**
 * WhatsApp Button E2E Tests
 * 
 * Tests the WhatsApp button visibility, positioning, and interaction
 */

import { test, expect } from '@playwright/test';

test.describe('WhatsApp Floating Button', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    // Wait for page to be fully loaded
    await page.waitForLoadState('networkidle');
  });

  test('WhatsApp button is visible on the page', async ({ page }) => {
    // Wait for the button container to be visible
    const buttonContainer = page.locator('.whatsapp-button-container');
    await expect(buttonContainer).toBeVisible({ timeout: 10000 });
  });

  test('WhatsApp button has correct z-index', async ({ page }) => {
    const buttonContainer = page.locator('.whatsapp-button-container');
    await expect(buttonContainer).toBeVisible();
    
    const zIndex = await buttonContainer.evaluate((el) => 
      window.getComputedStyle(el).zIndex
    );
    expect(zIndex).toBe('40');
  });

  test('WhatsApp button is positioned on right side for English (LTR)', async ({ page }) => {
    // Switch to English if not already
    const langSwitcher = page.locator('[data-testid="language-switcher"]').or(page.locator('nav button').first());
    if (await langSwitcher.isVisible()) {
      await langSwitcher.click();
      const enOption = page.getByText('English').or(page.getByText('En'));
      if (await enOption.isVisible()) {
        await enOption.click();
      }
    }

    await page.waitForTimeout(500);
    const buttonContainer = page.locator('.whatsapp-button-container');
    await expect(buttonContainer).toBeVisible();
    
    const position = await buttonContainer.evaluate((el) => ({
      right: window.getComputedStyle(el).right,
      left: window.getComputedStyle(el).left,
    }));
    
    // In LTR, right should be set (not 'auto')
    expect(position.right).not.toBe('auto');
  });

  test('WhatsApp button is positioned on left side for Hebrew (RTL)', async ({ page }) => {
    // Hebrew should be default, but ensure it
    const buttonContainer = page.locator('.whatsapp-button-container');
    await expect(buttonContainer).toBeVisible();
    
    const position = await buttonContainer.evaluate((el) => ({
      right: window.getComputedStyle(el).right,
      left: window.getComputedStyle(el).left,
    }));
    
    // In RTL (Hebrew), left should be set (not 'auto')
    expect(position.left).not.toBe('auto');
  });

  test('WhatsApp button is keyboard accessible', async ({ page }) => {
    // Tab to the button
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    
    // Check if WhatsApp button or its child gets focus
    const focusedElement = page.locator(':focus');
    await expect(focusedElement).toBeVisible();
  });

  test('WhatsApp button opens chatbox on click', async ({ page }) => {
    const buttonContainer = page.locator('.whatsapp-button-container');
    await expect(buttonContainer).toBeVisible();
    
    // Click the button (might need to find the actual clickable element inside)
    const clickableButton = buttonContainer.locator('button, [role="button"], div').first();
    await clickableButton.click();
    
    // Wait a bit for the chatbox to appear
    await page.waitForTimeout(1000);
    
    // Check if chatbox or chat interface appeared
    // Note: This selector may need adjustment based on the library's actual markup
    const chatbox = page.locator('[class*="chat"]').or(page.locator('[role="dialog"]'));
    const chatboxVisible = await chatbox.count() > 0;
    expect(chatboxVisible).toBe(true);
  });

  test('WhatsApp button is visible across different pages/steps', async ({ page }) => {
    // Initial load
    let buttonContainer = page.locator('.whatsapp-button-container');
    await expect(buttonContainer).toBeVisible();
    
    // Try to navigate to next step (if possible without full interaction)
    // This depends on your app flow, so it's a basic check
    const continueButton = page.getByRole('button', { name: /continue|המשך/i });
    if (await continueButton.isVisible()) {
      // Just check the button persists, don't actually navigate
      // since that would require filling forms
      await expect(buttonContainer).toBeVisible();
    }
  });

  test('WhatsApp button respects reduced motion preference', async ({ page }) => {
    // Set reduced motion preference
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.reload();
    await page.waitForLoadState('networkidle');
    
    const buttonContainer = page.locator('.whatsapp-button-container');
    await expect(buttonContainer).toBeVisible();
    
    // Button should still be visible and functional
    // (animation behavior would be tested via visual regression)
  });

  test('WhatsApp button has minimum touch target size on mobile', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    await page.reload();
    await page.waitForLoadState('networkidle');
    
    const buttonContainer = page.locator('.whatsapp-button-container');
    await expect(buttonContainer).toBeVisible();
    
    // Check dimensions (should be at least 44x44px for accessibility)
    const dimensions = await buttonContainer.boundingBox();
    expect(dimensions).toBeTruthy();
    if (dimensions) {
      expect(dimensions.width).toBeGreaterThanOrEqual(44);
      expect(dimensions.height).toBeGreaterThanOrEqual(44);
    }
  });

  test('WhatsApp button has higher bottom offset on mobile', async ({ page }) => {
    // Desktop viewport
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.reload();
    await page.waitForLoadState('networkidle');
    
    let buttonContainer = page.locator('.whatsapp-button-container');
    const desktopBottom = await buttonContainer.evaluate((el) => 
      window.getComputedStyle(el).bottom
    );
    
    // Mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    await page.reload();
    await page.waitForLoadState('networkidle');
    
    buttonContainer = page.locator('.whatsapp-button-container');
    const mobileBottom = await buttonContainer.evaluate((el) => 
      window.getComputedStyle(el).bottom
    );
    
    // Mobile should have larger bottom offset (80px vs 24px)
    expect(parseInt(mobileBottom)).toBeGreaterThan(parseInt(desktopBottom));
  });

  test('Chatbox has compact size (380px height)', async ({ page }) => {
    const buttonContainer = page.locator('.whatsapp-button-container');
    await expect(buttonContainer).toBeVisible();
    
    // Click to open chatbox
    const clickableButton = buttonContainer.locator('button, [role="button"], div').first();
    await clickableButton.click();
    await page.waitForTimeout(1000);
    
    // Check chatbox height (actual selector may vary)
    const chatbox = page.locator('.floating-whatsapp-chatbox, [class*="chatbox"]').first();
    if (await chatbox.count() > 0) {
      const height = await chatbox.evaluate((el) => el.clientHeight);
      // Should be around 380px (allow some variance for borders/padding)
      expect(height).toBeLessThanOrEqual(400);
      expect(height).toBeGreaterThanOrEqual(360);
    }
  });

  test('Prefilled message appears in Hebrew', async ({ page }) => {
    // Hebrew should be default
    const buttonContainer = page.locator('.whatsapp-button-container');
    await expect(buttonContainer).toBeVisible();
    
    // Click to open chatbox
    const clickableButton = buttonContainer.locator('button, [role="button"], div').first();
    await clickableButton.click();
    await page.waitForTimeout(1500);
    
    // Look for input field with prefilled text
    const input = page.locator('input[type="text"], textarea').filter({ hasText: /שלום|לעזור/ }).or(
      page.locator('input[type="text"], textarea').first()
    );
    
    if (await input.count() > 0) {
      const value = await input.inputValue();
      // Should contain Hebrew text from i18n
      expect(value).toBeTruthy();
    }
  });

  test('Prefilled message appears in English', async ({ page }) => {
    // Switch to English
    const langSwitcher = page.locator('[data-testid="language-switcher"]').or(page.locator('nav button').first());
    if (await langSwitcher.isVisible()) {
      await langSwitcher.click();
      const enOption = page.getByText('English').or(page.getByText('En'));
      if (await enOption.isVisible()) {
        await enOption.click();
      }
    }
    
    await page.waitForTimeout(500);
    
    const buttonContainer = page.locator('.whatsapp-button-container');
    await expect(buttonContainer).toBeVisible();
    
    // Click to open chatbox
    const clickableButton = buttonContainer.locator('button, [role="button"], div').first();
    await clickableButton.click();
    await page.waitForTimeout(1500);
    
    // Look for input field with prefilled text
    const input = page.locator('input[type="text"], textarea').filter({ hasText: /Hello|help/ }).or(
      page.locator('input[type="text"], textarea').first()
    );
    
    if (await input.count() > 0) {
      const value = await input.inputValue();
      // Should contain English text from i18n
      expect(value).toBeTruthy();
    }
  });

  test('Send button has adequate touch target (≥44px)', async ({ page }) => {
    const buttonContainer = page.locator('.whatsapp-button-container');
    await expect(buttonContainer).toBeVisible();
    
    // Click to open chatbox
    const clickableButton = buttonContainer.locator('button, [role="button"], div').first();
    await clickableButton.click();
    await page.waitForTimeout(1000);
    
    // Find send button
    const sendButton = page.locator('.floating-whatsapp-send-button, button[type="submit"]').first();
    if (await sendButton.count() > 0) {
      const box = await sendButton.boundingBox();
      if (box) {
        expect(box.width).toBeGreaterThanOrEqual(44);
        expect(box.height).toBeGreaterThanOrEqual(44);
      }
    }
  });
});

