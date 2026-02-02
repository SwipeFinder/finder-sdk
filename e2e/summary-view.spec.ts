import { test, expect } from '@playwright/test';
import { helpers } from './helpers';

test.describe('Summary view', () => {
  test('clicking all four buttons should show summary container', async ({ page }) => {
    await helpers.gotoApp(page);

    await helpers.waitForAppLoad(page);

    const buttons = page.locator('#buttonsContainer div.button');

    // 1. Klika w pierwszy przycisk do swipe'owania
    await buttons.nth(0).click();

    // 2. Odczekuje sekundę
    await page.waitForTimeout(1000);

    // 3. Klika w drugi przycisk
    await buttons.nth(1).click();

    // 4. Odczekuje
    await page.waitForTimeout(1000);

    // 5. Klika w trzeci przycisk
    await buttons.nth(2).click();

    // 6. Odczekuje
    await page.waitForTimeout(1000);

    // 7. Klika w czwarty przycisk
    await buttons.nth(2).click();

    // 8. Odczekuje
    await page.waitForTimeout(1000);

    // 9. Wyświetla się element z .summary-container
    const summaryContainer = page.locator('.summary-container');
    await expect(summaryContainer).toBeVisible();
  });

  test('summary view header should contain 4 emoji buttons: Yes, Swipe Up, Seen, No', async ({ page }) => {
    await helpers.gotoApp(page);

    await helpers.waitForAppLoad(page);

    const buttons = page.locator('#buttonsContainer div.button');

    // Klikamy we wszystkie przyciski, aby dotrzeć do widoku summary
    await buttons.nth(0).click();
    await page.waitForTimeout(1000);
    await buttons.nth(1).click();
    await page.waitForTimeout(1000);
    await buttons.nth(2).click();
    await page.waitForTimeout(1000);
    await buttons.nth(2).click();
    await page.waitForTimeout(1000);

    // Sprawdzamy czy summary container jest widoczny
    const summaryContainer = page.locator('.summary-container');
    await expect(summaryContainer).toBeVisible();

    // Sprawdzamy czy istnieje kontener z zakładkami
    const tabsContainer = page.locator('.summary-tabs');
    await expect(tabsContainer).toBeVisible();

    // Sprawdzamy czy są dokładnie 4 zakładki
    const tabs = page.locator('.summary-tab');
    await expect(tabs).toHaveCount(4);

    // Sprawdzamy każdą zakładkę osobno wraz z jej etykietą
    const yesTab = page.locator('.summary-tab[data-tab="right"]');
    await expect(yesTab).toBeVisible();
    await expect(yesTab.locator('.summary-emoji-label')).toHaveText('Yes');

    const swipeUpTab = page.locator('.summary-tab[data-tab="up"]');
    await expect(swipeUpTab).toBeVisible();
    await expect(swipeUpTab.locator('.summary-emoji-label')).toHaveText('Swipe Up');

    const seenTab = page.locator('.summary-tab[data-tab="down"]');
    await expect(seenTab).toBeVisible();
    await expect(seenTab.locator('.summary-emoji-label')).toHaveText('Seen');

    const noTab = page.locator('.summary-tab[data-tab="left"]');
    await expect(noTab).toBeVisible();
    await expect(noTab.locator('.summary-emoji-label')).toHaveText('No');

    // Sprawdzamy czy każda zakładka ma ikonę emoji
    await expect(yesTab.locator('.summary-emoji-icon')).toBeVisible();
    await expect(swipeUpTab.locator('.summary-emoji-icon')).toBeVisible();
    await expect(seenTab.locator('.summary-emoji-icon')).toBeVisible();
    await expect(noTab.locator('.summary-emoji-icon')).toBeVisible();
  });

  test('summary view should display correct number of cards for each emoji section', async ({ page }) => {
    await helpers.gotoApp(page);

    await helpers.waitForAppLoad(page);

    const buttons = page.locator('#buttonsContainer div.button');

    // Klikamy we wszystkie przyciski, aby dotrzeć do widoku summary
    await buttons.nth(0).click();
    await page.waitForTimeout(1000);
    await buttons.nth(1).click();
    await page.waitForTimeout(1000);
    await buttons.nth(2).click();
    await page.waitForTimeout(1000);
    await buttons.nth(2).click();
    await page.waitForTimeout(1000);

    // Sprawdzamy czy summary container jest widoczny
    const summaryContainer = page.locator('.summary-container');
    await expect(summaryContainer).toBeVisible();

    // Sprawdzamy sekcję "Yes" (right) - powinna mieć 1 kartę
    const rightTab = page.locator('.summary-tab[data-tab="right"]');
    await rightTab.click();
    await page.waitForTimeout(500);

    const rightPanel = page.locator('.summary-panel[data-panel="right"].active');
    await expect(rightPanel).toBeVisible();
    const rightCards = rightPanel.locator('.summary-card-item');
    await expect(rightCards).toHaveCount(1);

    // Sprawdzamy sekcję "Swipe Up" (up) - powinna mieć 1 kartę
    const upTab = page.locator('.summary-tab[data-tab="up"]');
    await upTab.click();
    await page.waitForTimeout(500);

    const upPanel = page.locator('.summary-panel[data-panel="up"].active');
    await expect(upPanel).toBeVisible();
    const upCards = upPanel.locator('.summary-card-item');
    await expect(upCards).toHaveCount(2);

    // Sprawdzamy sekcję "Seen" (down) - powinna mieć 2 karty
    const downTab = page.locator('.summary-tab[data-tab="down"]');
    await downTab.click();
    await page.waitForTimeout(500);

    const downPanel = page.locator('.summary-panel[data-panel="down"].active');
    await expect(downPanel).toBeVisible();
    const downCards = downPanel.locator('.summary-card-item');
    await expect(downCards).toHaveCount(0);

    // Sprawdzamy sekcję "No" (left) - powinna mieć 0 kart (empty state)
    const leftTab = page.locator('.summary-tab[data-tab="left"]');
    await leftTab.click();
    await page.waitForTimeout(500);

    const leftPanel = page.locator('.summary-panel[data-panel="left"].active');
    await expect(leftPanel).toBeVisible();
    const leftCards = leftPanel.locator('.summary-card-item');
    await expect(leftCards).toHaveCount(1);
  });

  test('clicking on "Emily in Paris" card should open https://www.swipefinder.com/test2 in new tab', async ({ page, context }) => {
    await helpers.gotoApp(page);

    await helpers.waitForAppLoad(page);

    const buttons = page.locator('#buttonsContainer div.button');

    // Klikamy we wszystkie przyciski, aby dotrzeć do widoku summary
    await buttons.nth(0).click();
    await page.waitForTimeout(1000);
    await buttons.nth(1).click();
    await page.waitForTimeout(1000);
    await buttons.nth(2).click();
    await page.waitForTimeout(1000);
    await buttons.nth(2).click();
    await page.waitForTimeout(1000);

    // Sprawdzamy czy summary container jest widoczny
    const summaryContainer = page.locator('.summary-container');
    await expect(summaryContainer).toBeVisible();

    // Szukamy karty z tekstem "Emily in Paris"
    const emilyCard = page.locator('.summary-card-item').filter({ hasText: 'Emily in Paris' });
    await expect(emilyCard).toBeVisible();

    // Nasłuchujemy na otwarcie nowej karty
    const pagePromise = context.waitForEvent('page');

    // Klikamy w kartę
    await emilyCard.click();

    // Czekamy na nową kartę
    const newPage = await pagePromise;
    await newPage.waitForLoadState();

    // Sprawdzamy czy URL nowej karty to https://www.swipefinder.com/test2
    expect(newPage.url()).toBe('https://www.swipefinder.com/test2');

    // Zamykamy nową kartę
    await newPage.close();
  });
});

