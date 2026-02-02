import { test, expect } from '@playwright/test';
import { helpers } from './helpers';

test.describe('Card Button Tests', () => {
  test('card-button should exist and contain correct text', async ({ page }) => {
    await helpers.gotoApp(page);

    await helpers.waitForAppLoad(page);

    // Check if card-button element exists
    const cardButton = page.locator('.card-button').first();
    await expect(cardButton).toBeVisible();

    // Check if it contains the expected text
    await expect(cardButton).toContainText('Swipefinder.com');
  });

  test('clicking card-button should open swipefinder.com in new tab', async ({ page, context }) => {
    await helpers.gotoApp(page);

    await helpers.waitForAppLoad(page);

    // Set up listener for new page/tab
    const pagePromise = context.waitForEvent('page');

    // Click the card button
    const cardButton = page.locator('.card-button').first();
    await cardButton.click();

    // Wait for the new page to open
    const newPage = await pagePromise;
    await newPage.waitForLoadState();

    // Verify the URL of the new page
    expect(newPage.url()).toContain('swipefinder.com');

    // Clean up - close the new page
    await newPage.close();
  });
});

