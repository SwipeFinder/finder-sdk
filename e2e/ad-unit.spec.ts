import { test, expect } from '@playwright/test';
import { SELECTORS, helpers } from './helpers';

test.describe('SwipeFinder Creative - Basic tests', () => {
  test('page should load', async ({ page }) => {
    // Navigate to main page with required creative parameter
    await helpers.gotoApp(page);

    // Check if page title is set
    await expect(page).toHaveTitle(/SwipeFinder|Swipefinder/i);
  });

  test('application should display first card', async ({ page }) => {
    // Navigate to main page with required creative parameter
    await helpers.gotoApp(page);

    // Wait for the application to load
    await helpers.waitForAppLoad(page);

    // Check if card container exists
    const cardVisible = await helpers.isVisible(page, SELECTORS.card);
    expect(cardVisible).toBeTruthy();

    // Check if there are exactly two cards
    const cards = page.locator(SELECTORS.card);
    await expect(cards).toHaveCount(2);
  });


  test('card-name should exist and contain correct text', async ({ page }) => {
    await helpers.gotoApp(page);

    await helpers.waitForAppLoad(page);

    // Check if card-name element exists (selecting first one as there are multiple cards)
    const cardName = page.locator('.card-content .card-name').first();
    await expect(cardName).toBeVisible();

    // Check if it contains the expected text
    await expect(cardName).toContainText('Emily in Paris');
  });


  test('adLogo element should exist', async ({ page }) => {
    await helpers.gotoApp(page);

    await helpers.waitForAppLoad(page);

    // Check if adLogo element exists
    const adLogo = page.locator('#adLogo');
    await expect(adLogo).toBeVisible();
  });
});
