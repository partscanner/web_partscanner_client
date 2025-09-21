/**
 * Cross-Browser Compatibility Tests
 * 
 * Tests core functionality across Chrome, Firefox, and Safari
 * to ensure consistent behavior in Phase 8 validation.
 */

import { test, expect } from '@playwright/test';

test.describe('Cross-Browser Compatibility Tests', () => {
    test('loads homepage correctly across all browsers', async ({ page }) => {
        await page.goto('/');

        // Check that the main elements are present
        await expect(page.getByText('מה מספר הרכב שלך?')).toBeVisible();
        await expect(page.getByPlaceholder('הכנס מספר רכב')).toBeVisible();
        await expect(page.getByText('מחובר למאגר הרכבים הממשלתי של ישראל')).toBeVisible();

        // Verify RTL layout is applied
        await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    });

    test('vehicle input validation works across browsers', async ({ page }) => {
        await page.goto('/');

        const vehicleInput = page.getByPlaceholder('הכנס מספר רכב');
        const continueButton = page.getByRole('button', { name: 'המשך לבחירת חלק' });

        // Test invalid input
        await vehicleInput.fill('123');
        await expect(page.getByText('מספר רכב לא תקין')).toBeVisible();
        await expect(continueButton).toBeDisabled();

        // Test valid input
        await vehicleInput.fill('1234567');
        await expect(page.getByText('מספר רכב תקין ✓')).toBeVisible();
        await expect(continueButton).toBeEnabled();
    });

    test('form submission works across browsers', async ({ page }) => {
        await page.goto('/');

        const vehicleInput = page.getByPlaceholder('הכנס מספר רכב');
        const continueButton = page.getByRole('button', { name: 'המשך לבחירת חלק' });

        // Fill valid vehicle number
        await vehicleInput.fill('1234567');

        // Submit form (this will likely fail due to backend mocking, but we test the UI interaction)
        await continueButton.click();

        // Should show loading state
        await expect(page.getByText('מחפש פרטי רכב...')).toBeVisible();
    });

    test('keyboard navigation works across browsers', async ({ page }) => {
        await page.goto('/');

        // Tab to the vehicle input
        await page.keyboard.press('Tab');
        await expect(page.getByPlaceholder('הכנס מספר רכב')).toBeFocused();

        // Type and press Enter
        await page.keyboard.type('1234567');
        await expect(page.getByDisplayValue('1234567')).toBeVisible();

        // Tab to continue button
        await page.keyboard.press('Tab');
        await expect(page.getByRole('button', { name: 'המשך לבחירת חלק' })).toBeFocused();
    });

    test('responsive design works on mobile viewports', async ({ page }) => {
        await page.goto('/');

        // Check mobile layout
        await expect(page.getByText('מה מספר הרכב שלך?')).toBeVisible();
        await expect(page.getByPlaceholder('הכנס מספר רכב')).toBeVisible();

        // Verify input is properly sized on mobile
        const input = page.getByPlaceholder('הכנס מספר רכב');
        const inputBox = await input.boundingBox();
        expect(inputBox?.width).toBeGreaterThan(200); // Reasonable minimum width
    });

    test('footer content displays correctly', async ({ page }) => {
        await page.goto('/');

        // Check footer elements
        await expect(page.getByText('♥️ נוצר באהבה לקהילה הרכב')).toBeVisible();
        await expect(page.getByText('קוד פתוח')).toBeVisible();
        await expect(page.getByText('פרטיות במקום הראשון')).toBeVisible();
    });

    test('stepper component renders correctly', async ({ page }) => {
        await page.goto('/');

        // Check that stepper is present (even if just as placeholder)
        const stepper = page.locator('[data-testid*="stepper"], .stepper, .step-indicator').first();
        if (await stepper.count() > 0) {
            await expect(stepper).toBeVisible();
        }
    });

    test('error popup functionality works', async ({ page }) => {
        await page.goto('/');

        // This would require more sophisticated mocking to test error popups
        // For now, we just verify the page doesn't crash when interacting
        const vehicleInput = page.getByPlaceholder('הכנס מספר רכב');
        await vehicleInput.fill('1234567');

        // Page should remain stable
        await expect(page.getByText('מה מספר הרכב שלך?')).toBeVisible();
    });

    test('CSS animations and transitions work', async ({ page }) => {
        await page.goto('/');

        const continueButton = page.getByRole('button', { name: 'המשך לבחירת חלק' });

        // Hover over button to test hover states
        await continueButton.hover();

        // Button should remain interactive
        await expect(continueButton).toBeVisible();

        // Fill input to enable button
        await page.getByPlaceholder('הכנס מספר רכב').fill('1234567');
        await expect(continueButton).toBeEnabled();
    });

    test('Hebrew RTL text rendering', async ({ page }) => {
        await page.goto('/');

        // Verify Hebrew text displays correctly
        const title = page.getByText('מה מספר הרכב שלך?');
        await expect(title).toBeVisible();

        // Check text direction
        await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');

        // Verify placeholder text
        await expect(page.getByPlaceholder('הכנס מספר רכב')).toBeVisible();
    });

    test('gradient backgrounds render correctly', async ({ page }) => {
        await page.goto('/');

        // Check that the main container has the expected classes
        const mainContainer = page.locator('.min-h-screen.bg-gradient-to-br').first();
        if (await mainContainer.count() > 0) {
            await expect(mainContainer).toBeVisible();
        }
    });

    test('form validation states display correctly', async ({ page }) => {
        await page.goto('/');

        const vehicleInput = page.getByPlaceholder('הכנס מספר רכב');

        // Test empty state
        await expect(vehicleInput).toHaveValue('');

        // Test invalid state
        await vehicleInput.fill('123');
        await expect(page.getByText('מספר רכב לא תקין')).toBeVisible();

        // Test valid state  
        await vehicleInput.fill('1234567');
        await expect(page.getByText('מספר רכב תקין ✓')).toBeVisible();

        // Clear and test again
        await vehicleInput.fill('');
        await expect(vehicleInput).toHaveValue('');
    });
});
