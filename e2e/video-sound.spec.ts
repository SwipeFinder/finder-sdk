import { test, expect } from '@playwright/test';
import { helpers } from './helpers';

test.describe('Video sound controls', () => {
  test('clicking volume control should unmute playing video', async ({ page }) => {
    await helpers.gotoApp(page);

    await helpers.waitForAppLoad(page);

    // Wait for video element to be present
    const videoElement = page.locator('hls-video.card-video, video.card-video').first();
    await expect(videoElement).toBeVisible();

    // Check initial muted state (videos should be muted by default)
    const initialMutedState = await videoElement.evaluate((el: HTMLVideoElement) => el.muted);
    expect(initialMutedState).toBeTruthy();

    // Wait for volume control to be visible
    const volumeControl = page.locator('.volume-control');
    await expect(volumeControl).toBeVisible();

    // Click on volume control to unmute
    await volumeControl.click();

    // Wait a bit for the state to update
    await page.waitForTimeout(200);

    // Check that video is now unmuted
    const mutedStateAfterClick = await videoElement.evaluate((el: HTMLVideoElement) => el.muted);
    expect(mutedStateAfterClick).toBeFalsy();
  });


  test('after swiping to second card, video sound should be automatically enabled', async ({ page }) => {
    await helpers.gotoApp(page);

    await helpers.waitForAppLoad(page);

    // Wait for video element to be present
    const videoElement = page.locator('hls-video.card-video, video.card-video').first();
    await expect(videoElement).toBeVisible();

    // Check initial muted state (videos should be muted by default)
    const initialMutedState = await videoElement.evaluate((el: HTMLVideoElement) => el.muted);
    expect(initialMutedState).toBeTruthy();

    // Get first card ID before swiping
    const firstCard = page.locator('.card').first();
    await expect(firstCard).toBeVisible();
    const firstCardId = await firstCard.getAttribute('id');
    expect(firstCardId).toBeTruthy();

    // Click first button to swipe to the next card
    const firstButton = page.locator('#buttonsContainer div.button').first();
    await firstButton.click();

    // Wait for swipe animation and auto-unmute logic (500ms delay in code)
    await page.waitForTimeout(1000);

    // Verify first card is removed
    const removedCard = page.locator(`[id="${firstCardId}"]`);
    await expect(removedCard).not.toBeAttached();

    // Get new video element (from second card)
    const newVideoElement = page.locator('hls-video.card-video, video.card-video').first();
    await expect(newVideoElement).toBeVisible();

    // Check that video is now unmuted (auto-unmuted after first swipe)
    const mutedStateAfterSwipe = await newVideoElement.evaluate((el: HTMLVideoElement) => el.muted);
    expect(mutedStateAfterSwipe).toBeFalsy();
  });


  test('after manually muting sound on second card, sound should remain muted on third card', async ({ page }) => {
    await helpers.gotoApp(page);

    await helpers.waitForAppLoad(page);

    // Get first card ID
    const firstCard = page.locator('.card').first();
    await expect(firstCard).toBeVisible();
    const firstCardId = await firstCard.getAttribute('id');

    // Swipe to second card
    const firstButton = page.locator('#buttonsContainer div.button').first();
    await firstButton.click();

    // Wait for swipe animation and auto-unmute logic
    await page.waitForTimeout(1000);

    // Verify we're on second card
    const removedFirstCard = page.locator(`[id="${firstCardId}"]`);
    await expect(removedFirstCard).not.toBeAttached();

    // Get second card video element and verify it's unmuted
    const secondCardVideo = page.locator('hls-video.card-video, video.card-video').first();
    await expect(secondCardVideo).toBeVisible();
    const secondCardMutedState = await secondCardVideo.evaluate((el: HTMLVideoElement) => el.muted);
    expect(secondCardMutedState).toBeFalsy();

    // Get second card ID before muting and swiping
    const secondCard = page.locator('.card').first();
    const secondCardId = await secondCard.getAttribute('id');
    expect(secondCardId).toBeTruthy();

    // Manually mute sound by clicking volume control
    const volumeControl = page.locator('.volume-control');
    await expect(volumeControl).toBeVisible();
    await volumeControl.click();

    // Wait for mute state to update
    await page.waitForTimeout(200);

    // Verify video is now muted
    const mutedAfterClick = await secondCardVideo.evaluate((el: HTMLVideoElement) => el.muted);
    expect(mutedAfterClick).toBeTruthy();

    // Swipe to third card
    await firstButton.click();

    // Wait for swipe animation
    await page.waitForTimeout(1000);

    // Verify second card is removed
    const removedSecondCard = page.locator(`[id="${secondCardId}"]`);
    await expect(removedSecondCard).not.toBeAttached();

    // Get third card video element
    const thirdCardVideo = page.locator('hls-video.card-video, video.card-video').first();
    await expect(thirdCardVideo).toBeVisible();

    // Check that video remains muted (user preference should be preserved)
    const thirdCardMutedState = await thirdCardVideo.evaluate((el: HTMLVideoElement) => el.muted);
    expect(thirdCardMutedState).toBeTruthy();
  });
});

