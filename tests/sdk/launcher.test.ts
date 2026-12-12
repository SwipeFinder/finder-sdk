import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { initSwipeFinder, cleanupWidget } = vi.hoisted(() => {
  const cleanupWidget = vi.fn();
  return { cleanupWidget, initSwipeFinder: vi.fn(() => cleanupWidget) };
});

vi.mock('../../src/sdk/index', () => ({ initSwipeFinder }));

import { initSwipeFinderLauncher, type SwipeFinderLauncher } from '../../src/sdk/launcher';
import { saveResumeState } from '../../src/services/resumeStore';
import { articleCard } from '../fixtures';

const OPTIONS = { backendUrl: 'https://api.example.com', finderId: 'f-1' };

const host = () => document.getElementById('swipefinder-launcher-host')!;
const shadow = () => host().shadowRoot!;
const fab = () => shadow().querySelector<HTMLButtonElement>('.sf-fab')!;
const overlay = () => shadow().querySelector<HTMLDivElement>('.sf-overlay')!;
const closeButton = () => shadow().querySelector<HTMLButtonElement>('.sf-close')!;
const pressBackdrop = (el: HTMLElement) => {
  el.dispatchEvent(new Event('pointerdown', { bubbles: true, composed: true }));
  el.click();
};
const widgetContainer = () => host().querySelector<HTMLDivElement>('.sf-widget-container')!;

describe('initSwipeFinderLauncher', () => {
  let launcher: SwipeFinderLauncher | undefined;

  beforeEach(() => {
    initSwipeFinder.mockClear();
    cleanupWidget.mockClear();
  });

  afterEach(() => {
    launcher?.destroy();
    launcher = undefined;
    document.body.style.overflow = '';
  });

  it('validates required options', () => {
    expect(() => initSwipeFinderLauncher({ ...OPTIONS, finderId: '' })).toThrow('`finderId` is required');
    expect(() => initSwipeFinderLauncher({ ...OPTIONS, backendUrl: '' })).toThrow('`backendUrl` is required');
  });

  it('refuses to initialize twice on the same page', () => {
    launcher = initSwipeFinderLauncher(OPTIONS);
    expect(() => initSwipeFinderLauncher(OPTIONS)).toThrow('already initialized');
  });

  it('renders a closed launcher inside a shadow root without mounting the widget', () => {
    launcher = initSwipeFinderLauncher({ ...OPTIONS, buttonColor: '#123456', zIndex: 42 });

    expect(host().style.zIndex).toBe('42');
    expect(fab()).toHaveAttribute('aria-label', 'Open Swipefinder');
    expect(shadow().querySelector('style')!.textContent).toContain('#123456');
    expect(launcher.isOpen()).toBe(false);
    expect(widgetContainer().hidden).toBe(true);
    expect(initSwipeFinder).not.toHaveBeenCalled();
  });

  it('opens on button click, mounting the widget and locking page scroll', () => {
    launcher = initSwipeFinderLauncher({ ...OPTIONS, previewToken: 'tkn' });
    fab().click();

    expect(launcher.isOpen()).toBe(true);
    expect(overlay()).toHaveClass('sf-open');
    expect(overlay()).toHaveAttribute('aria-hidden', 'false');
    expect(fab()).toHaveClass('sf-hidden');
    expect(widgetContainer().hidden).toBe(false);
    expect(document.body.style.overflow).toBe('hidden');
    expect(initSwipeFinder).toHaveBeenCalledWith({ ...OPTIONS, previewToken: 'tkn', element: widgetContainer() });
  });

  it('closes via close button, Escape and backdrop click, but not panel clicks', () => {
    document.body.style.overflow = 'scroll';
    launcher = initSwipeFinderLauncher(OPTIONS);

    launcher.open();
    closeButton().click();
    expect(launcher.isOpen()).toBe(false);
    expect(document.body.style.overflow).toBe('scroll');

    launcher.open();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(launcher.isOpen()).toBe(false);

    launcher.open();
    shadow().querySelector<HTMLDivElement>('.sf-panel')!.click();
    expect(launcher.isOpen()).toBe(true);
    pressBackdrop(overlay());
    expect(launcher.isOpen()).toBe(false);
  });

  it('does not close when a swipe starts on the panel and is released over the backdrop', () => {
    launcher = initSwipeFinderLauncher(OPTIONS);
    launcher.open();

    const panel = shadow().querySelector<HTMLDivElement>('.sf-panel')!;
    panel.dispatchEvent(new Event('pointerdown', { bubbles: true, composed: true }));
    overlay().click();
    expect(launcher.isOpen()).toBe(true);

    // Swipe that started inside the widget (light DOM, slotted into the panel)
    widgetContainer().dispatchEvent(new Event('pointerdown', { bubbles: true, composed: true }));
    overlay().click();
    expect(launcher.isOpen()).toBe(true);

    // A plain click without any preceding press on the backdrop is ignored too
    overlay().click();
    expect(launcher.isOpen()).toBe(true);

    pressBackdrop(overlay());
    expect(launcher.isOpen()).toBe(false);
  });

  it('keeps the widget mounted between opens by default', () => {
    launcher = initSwipeFinderLauncher(OPTIONS);
    launcher.open();
    launcher.close();
    launcher.open();
    expect(initSwipeFinder).toHaveBeenCalledTimes(1);
    expect(cleanupWidget).not.toHaveBeenCalled();
  });

  it('unmounts the widget on close with destroyOnClose', () => {
    launcher = initSwipeFinderLauncher({ ...OPTIONS, destroyOnClose: true });
    launcher.open();
    launcher.close();
    expect(cleanupWidget).toHaveBeenCalledTimes(1);
    launcher.open();
    expect(initSwipeFinder).toHaveBeenCalledTimes(2);
  });

  it('opens automatically with autoOpen', () => {
    launcher = initSwipeFinderLauncher({ ...OPTIONS, autoOpen: true });
    expect(launcher.isOpen()).toBe(true);
  });

  it('opens automatically when returning from an article', () => {
    saveResumeState({ finderId: 'f-1', card: articleCard() });
    launcher = initSwipeFinderLauncher(OPTIONS);
    expect(launcher.isOpen()).toBe(true);
  });

  it('destroy removes everything and makes the handle inert', () => {
    launcher = initSwipeFinderLauncher(OPTIONS);
    launcher.open();
    launcher.destroy();

    expect(document.getElementById('swipefinder-launcher-host')).toBeNull();
    expect(cleanupWidget).toHaveBeenCalledTimes(1);
    expect(document.body.style.overflow).toBe('');

    launcher.open();
    expect(launcher.isOpen()).toBe(false);
    launcher = undefined;
  });
});
