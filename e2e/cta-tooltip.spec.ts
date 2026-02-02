import { test, expect } from '@playwright/test';
import { helpers } from './helpers';

test.describe('cta-tooltip', () => {
  test('cta-tooltip should exist and contain correct text', async ({ page }) => {
    await helpers.gotoApp(page);

    await helpers.waitForAppLoad(page);

    // Check if cta-tooltip element exists
    const ctaTooltip = page.locator('.cta-tooltip');
    await expect(ctaTooltip).toBeVisible();

    // Check if it contains the expected text
    await expect(ctaTooltip).toContainText('Ad Unit E2E Test');
  });
});

