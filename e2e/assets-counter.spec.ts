import { test, expect } from '@playwright/test';
import { helpers } from './helpers';

test.describe('assets-counter', () => {
  test('should display cards-counter element with correct text', async ({ page }) => {
    await helpers.gotoApp(page);

    await helpers.waitForAppLoad(page);

    // Check if cards-counter element exists and is visible
    const cardsCounter = page.locator('.cards-counter');
    await expect(cardsCounter).toBeVisible();

    // Check if it contains the expected text
    await expect(cardsCounter).toContainText('Scroll to the result 1 / 4');
  });

  test('should update counter text after swiping', async ({ page }) => {
    await helpers.gotoApp(page);

    await helpers.waitForAppLoad(page);

    // Click on the first button in buttonsContainer
    const firstButton = page.locator('#buttonsContainer div.button').first();
    await firstButton.click();

    // Check if the counter text changed to 2 / 3
    const cardsCounter = page.locator('.cards-counter');
    await expect(cardsCounter).toContainText('Scroll to the result 2 / 4');
  });
});
