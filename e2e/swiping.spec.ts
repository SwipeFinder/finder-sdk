import { test, expect } from '@playwright/test';
import { helpers } from './helpers';

test.describe('swiping', () => {
  test('swipe-buttons controls should be visible', async ({ page }) => {
    await helpers.gotoApp(page);

    await helpers.waitForAppLoad(page);

    // Check if buttonsContainer has exactly 4 buttons
    const buttons = page.locator('#buttonsContainer div.button');
    await expect(buttons).toHaveCount(4);
  });

  test('swipe-buttons should have correct labels', async ({ page }) => {
    await helpers.gotoApp(page);

    await helpers.waitForAppLoad(page);

    // Check labels for each button
    // Button dla swipe w prawo (like) - "Yes"
    const likeButton = page.locator('.like-btn').locator('xpath=..'); // Pobiera button-container
    const likeLabel = likeButton.locator('.button-label');
    await expect(likeLabel).toHaveText('Yes');

    // Button dla swipe w lewo (dislike) - "No"
    const dislikeButton = page.locator('.dislike-btn').locator('xpath=..'); // Pobiera button-container
    const dislikeLabel = dislikeButton.locator('.button-label');
    await expect(dislikeLabel).toHaveText('No');

    // Button dla swipe w górę (maybe) - "Swipe Up"
    const maybeButton = page.locator('.maybe-btn').locator('xpath=..'); // Pobiera button-container
    const maybeLabel = maybeButton.locator('.button-label');
    await expect(maybeLabel).toHaveText('Swipe Up');

    // Button dla swipe w dół (seen) - "Seen"
    const seenButton = page.locator('.seen-btn').locator('xpath=..'); // Pobiera button-container
    const seenLabel = seenButton.locator('.button-label');
    await expect(seenLabel).toHaveText('Seen');
  });

  test('clicking first button should remove the first card and show two other cards', async ({ page }) => {
    await helpers.gotoApp(page);

    await helpers.waitForAppLoad(page);

    // 1. Sprawdza jaki ID ma pierwszy element .card
    const firstCard = page.locator('.card').first();
    await expect(firstCard).toBeVisible();
    const firstCardId = await firstCard.getAttribute('id');
    expect(firstCardId).toBeTruthy();

    // 2. Klika w pierwszy button
    const firstButton = page.locator('#buttonsContainer div.button').first();
    await firstButton.click();

    // 3. Odczekuje sekundę
    await page.waitForTimeout(1000);

    // 4. Sprawdza czy element od id z pierwszej karty już nie istnieje
    const removedCard = page.locator(`[id="${firstCardId}"]`);
    await expect(removedCard).not.toBeAttached();

    // 5. Sprawdza czy pojawiły się dwa inne elementy .card
    const cards = page.locator('.card');
    await expect(cards).toHaveCount(2);
  });

  test('swiping first card to the right should remove it and show two other cards', async ({ page }) => {
    await helpers.gotoApp(page);

    await helpers.waitForAppLoad(page);

    // 1. Sprawdza jaki ID ma pierwszy element .card
    const firstCard = page.locator('.card').first();
    await expect(firstCard).toBeVisible();
    const firstCardId = await firstCard.getAttribute('id');
    expect(firstCardId).toBeTruthy();

    // 2. Wykonuje gest swipe'owania w prawo na pierwszej karcie (symulacja dotyku)
    const boundingBox = await firstCard.boundingBox();
    if (boundingBox) {
      const startX = boundingBox.x + boundingBox.width / 2;
      const startY = boundingBox.y + boundingBox.height / 2;
      const endX = startX + 300; // Swipe w prawo o 300px

      // Symulacja gestu swipe używając touch events
      await page.evaluate(({ x, y, endX }) => {
        const element = document.elementFromPoint(x, y);
        if (!element) return;

        const touch = new Touch({
          identifier: Date.now(),
          target: element,
          clientX: x,
          clientY: y,
          screenX: x,
          screenY: y,
          pageX: x,
          pageY: y,
        });

        // touchstart
        element.dispatchEvent(new TouchEvent('touchstart', {
          bubbles: true,
          cancelable: true,
          touches: [touch],
          targetTouches: [touch],
          changedTouches: [touch],
        }));

        // touchmove
        setTimeout(() => {
          const touchMove = new Touch({
            identifier: touch.identifier,
            target: element,
            clientX: endX,
            clientY: y,
            screenX: endX,
            screenY: y,
            pageX: endX,
            pageY: y,
          });

          element.dispatchEvent(new TouchEvent('touchmove', {
            bubbles: true,
            cancelable: true,
            touches: [touchMove],
            targetTouches: [touchMove],
            changedTouches: [touchMove],
          }));

          // touchend
          setTimeout(() => {
            element.dispatchEvent(new TouchEvent('touchend', {
              bubbles: true,
              cancelable: true,
              touches: [],
              targetTouches: [],
              changedTouches: [touchMove],
            }));
          }, 50);
        }, 50);
      }, { x: startX, y: startY, endX });

      // Czekaj na zakończenie animacji touch events
      await page.waitForTimeout(200);
    }

    // 3. Odczekuje sekundę
    await page.waitForTimeout(1000);

    // 4. Sprawdza czy element od id z pierwszej karty już nie istnieje
    const removedCard = page.locator(`[id="${firstCardId}"]`);
    await expect(removedCard).not.toBeAttached();

    // 5. Sprawdza czy pojawiły się dwa inne elementy .card
    const cards = page.locator('.card');
    await expect(cards).toHaveCount(2);
  });

  test('swiping first card to the left should remove it and show two other cards', async ({ page }) => {
    await helpers.gotoApp(page);

    await helpers.waitForAppLoad(page);

    // 1. Sprawdza jaki ID ma pierwszy element .card
    const firstCard = page.locator('.card').first();
    await expect(firstCard).toBeVisible();
    const firstCardId = await firstCard.getAttribute('id');
    expect(firstCardId).toBeTruthy();

    // 2. Wykonuje gest swipe'owania w lewo na pierwszej karcie (symulacja dotyku)
    const boundingBox = await firstCard.boundingBox();
    if (boundingBox) {
      const startX = boundingBox.x + boundingBox.width / 2;
      const startY = boundingBox.y + boundingBox.height / 2;
      const endX = startX - 300; // Swipe w lewo o 300px

      // Symulacja gestu swipe używając touch events
      await page.evaluate(({ x, y, endX }) => {
        const element = document.elementFromPoint(x, y);
        if (!element) return;

        const touch = new Touch({
          identifier: Date.now(),
          target: element,
          clientX: x,
          clientY: y,
          screenX: x,
          screenY: y,
          pageX: x,
          pageY: y,
        });

        // touchstart
        element.dispatchEvent(new TouchEvent('touchstart', {
          bubbles: true,
          cancelable: true,
          touches: [touch],
          targetTouches: [touch],
          changedTouches: [touch],
        }));

        // touchmove
        setTimeout(() => {
          const touchMove = new Touch({
            identifier: touch.identifier,
            target: element,
            clientX: endX,
            clientY: y,
            screenX: endX,
            screenY: y,
            pageX: endX,
            pageY: y,
          });

          element.dispatchEvent(new TouchEvent('touchmove', {
            bubbles: true,
            cancelable: true,
            touches: [touchMove],
            targetTouches: [touchMove],
            changedTouches: [touchMove],
          }));

          // touchend
          setTimeout(() => {
            element.dispatchEvent(new TouchEvent('touchend', {
              bubbles: true,
              cancelable: true,
              touches: [],
              targetTouches: [],
              changedTouches: [touchMove],
            }));
          }, 50);
        }, 50);
      }, { x: startX, y: startY, endX });

      // Czekaj na zakończenie animacji touch events
      await page.waitForTimeout(200);
    }

    // 3. Odczekuje sekundę
    await page.waitForTimeout(1000);

    // 4. Sprawdza czy element od id z pierwszej karty już nie istnieje
    const removedCard = page.locator(`[id="${firstCardId}"]`);
    await expect(removedCard).not.toBeAttached();

    // 5. Sprawdza czy pojawiły się dwa inne elementy .card
    const cards = page.locator('.card');
    await expect(cards).toHaveCount(2);
  });

  test('swiping first card up should NOT remove it (swipe up is not supported)', async ({ page }) => {
    await helpers.gotoApp(page);

    await helpers.waitForAppLoad(page);

    // 1. Sprawdza jaki ID ma pierwszy element .card
    const firstCard = page.locator('.card').first();
    await expect(firstCard).toBeVisible();
    const firstCardId = await firstCard.getAttribute('id');
    expect(firstCardId).toBeTruthy();

    // 2. Wykonuje gest swipe'owania w górę na pierwszej karcie (symulacja dotyku)
    const boundingBox = await firstCard.boundingBox();
    if (boundingBox) {
      const startX = boundingBox.x + boundingBox.width / 2;
      const startY = boundingBox.y + boundingBox.height / 2;
      const endY = startY - 300; // Swipe w górę o 300px

      // Symulacja gestu swipe używając touch events
      await page.evaluate(({ x, y, endY }) => {
        const element = document.elementFromPoint(x, y);
        if (!element) return;

        const touch = new Touch({
          identifier: Date.now(),
          target: element,
          clientX: x,
          clientY: y,
          screenX: x,
          screenY: y,
          pageX: x,
          pageY: y,
        });

        // touchstart
        element.dispatchEvent(new TouchEvent('touchstart', {
          bubbles: true,
          cancelable: true,
          touches: [touch],
          targetTouches: [touch],
          changedTouches: [touch],
        }));

        // touchmove
        setTimeout(() => {
          const touchMove = new Touch({
            identifier: touch.identifier,
            target: element,
            clientX: x,
            clientY: endY,
            screenX: x,
            screenY: endY,
            pageX: x,
            pageY: endY,
          });

          element.dispatchEvent(new TouchEvent('touchmove', {
            bubbles: true,
            cancelable: true,
            touches: [touchMove],
            targetTouches: [touchMove],
            changedTouches: [touchMove],
          }));

          // touchend
          setTimeout(() => {
            element.dispatchEvent(new TouchEvent('touchend', {
              bubbles: true,
              cancelable: true,
              touches: [],
              targetTouches: [],
              changedTouches: [touchMove],
            }));
          }, 50);
        }, 50);
      }, { x: startX, y: startY, endY });

      // Czekaj na zakończenie animacji touch events
      await page.waitForTimeout(200);
    }

    // 3. Odczekuje sekundę
    await page.waitForTimeout(1000);

    // 4. Sprawdza czy element od id z pierwszej karty NADAL istnieje (NIE został usunięty)
    const cardStillPresent = page.locator(`[id="${firstCardId}"]`);
    await expect(cardStillPresent).toBeAttached();

    // 5. Sprawdza czy nadal są dwa elementy .card (nie pojawiły się nowe)
    const cards = page.locator('.card');
    await expect(cards).toHaveCount(2);
  });

  test('swiping first card down should remove it and show two other cards', async ({ page }) => {
    await helpers.gotoApp(page);

    await helpers.waitForAppLoad(page);

    // 1. Sprawdza jaki ID ma pierwszy element .card
    const firstCard = page.locator('.card').first();
    await expect(firstCard).toBeVisible();
    const firstCardId = await firstCard.getAttribute('id');
    expect(firstCardId).toBeTruthy();

    // 2. Wykonuje gest swipe'owania w dół na pierwszej karcie (symulacja dotyku)
    const boundingBox = await firstCard.boundingBox();
    if (boundingBox) {
      const startX = boundingBox.x + boundingBox.width / 2;
      const startY = boundingBox.y + boundingBox.height / 2;
      const endY = startY + 300; // Swipe w dół o 300px

      // Symulacja gestu swipe używając touch events
      await page.evaluate(({ x, y, endY }) => {
        const element = document.elementFromPoint(x, y);
        if (!element) return;

        const touch = new Touch({
          identifier: Date.now(),
          target: element,
          clientX: x,
          clientY: y,
          screenX: x,
          screenY: y,
          pageX: x,
          pageY: y,
        });

        // touchstart
        element.dispatchEvent(new TouchEvent('touchstart', {
          bubbles: true,
          cancelable: true,
          touches: [touch],
          targetTouches: [touch],
          changedTouches: [touch],
        }));

        // touchmove
        setTimeout(() => {
          const touchMove = new Touch({
            identifier: touch.identifier,
            target: element,
            clientX: x,
            clientY: endY,
            screenX: x,
            screenY: endY,
            pageX: x,
            pageY: endY,
          });

          element.dispatchEvent(new TouchEvent('touchmove', {
            bubbles: true,
            cancelable: true,
            touches: [touchMove],
            targetTouches: [touchMove],
            changedTouches: [touchMove],
          }));

          // touchend
          setTimeout(() => {
            element.dispatchEvent(new TouchEvent('touchend', {
              bubbles: true,
              cancelable: true,
              touches: [],
              targetTouches: [],
              changedTouches: [touchMove],
            }));
          }, 50);
        }, 50);
      }, { x: startX, y: startY, endY });

      // Czekaj na zakończenie animacji touch events
      await page.waitForTimeout(200);
    }

    // 3. Odczekuje sekundę
    await page.waitForTimeout(1000);

    // 4. Sprawdza czy element od id z pierwszej karty już nie istnieje
    const removedCard = page.locator(`[id="${firstCardId}"]`);
    await expect(removedCard).not.toBeAttached();

    // 5. Sprawdza czy pojawiły się dwa inne elementy .card
    const cards = page.locator('.card');
    await expect(cards).toHaveCount(2);
  });
});

