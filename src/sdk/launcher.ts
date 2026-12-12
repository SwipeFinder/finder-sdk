import { initSwipeFinder, SwipeFinderOptions } from './index';
import { hasResumeState } from '../services/resumeStore';

/** Options accepted by the floating launcher (everything from SwipeFinderOptions except `element`, which the launcher manages itself). */
export interface SwipeFinderLauncherOptions extends Omit<SwipeFinderOptions, 'element'> {
  /** Accent color of the floating button. Defaults to Swipefinder orange. */
  buttonColor?: string;
  /** Stacking context for the launcher UI. Defaults to 2147483000 (just below max). */
  zIndex?: number;
  /** If true, the widget is unmounted every time the modal closes (fresh session on each open). Defaults to false — widget state is preserved between opens. */
  destroyOnClose?: boolean;
  /** Automatically open the modal right after initialization. Defaults to false. */
  autoOpen?: boolean;
}

export interface SwipeFinderLauncher {
  /** Open the Swipefinder modal. */
  open: () => void;
  /** Close the Swipefinder modal. */
  close: () => void;
  /** Whether the modal is currently open. */
  isOpen: () => boolean;
  /** Remove the launcher (button + modal + widget) from the page entirely. */
  destroy: () => void;
}

const HOST_ID = 'swipefinder-launcher-host';
const DEFAULT_BUTTON_COLOR = '#ff6b2c';
const DEFAULT_Z_INDEX = 2147483000;

const LOGO_SVG = `
<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <rect x="5" y="2.5" width="14" height="19" rx="3"></rect>
  <path d="M9 12.5l2.2 2.2L15.5 9"></path>
</svg>`;

const CLOSE_SVG = `
<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true">
  <path d="M6 6l12 12M18 6L6 18"></path>
</svg>`;

/**
 * All launcher styles live inside a Shadow DOM so publisher page CSS cannot
 * leak in, and these rules cannot leak out.
 */
function buildShadowCss(buttonColor: string): string {
  return `
:host { all: initial; }
*, *::before, *::after { box-sizing: border-box; }

.sf-fab {
  position: fixed;
  right: 24px;
  bottom: 24px;
  width: 60px;
  height: 60px;
  border: none;
  border-radius: 50%;
  background: ${buttonColor};
  color: #fff;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  margin: 0;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.25), 0 2px 4px rgba(0, 0, 0, 0.15);
  transition: transform 0.18s ease, box-shadow 0.18s ease;
  -webkit-tap-highlight-color: transparent;
}
.sf-fab:hover { transform: scale(1.08); box-shadow: 0 6px 20px rgba(0, 0, 0, 0.3); }
.sf-fab:active { transform: scale(0.96); }
.sf-fab:focus-visible { outline: 3px solid rgba(255, 255, 255, 0.85); outline-offset: 2px; }
.sf-fab.sf-hidden { display: none; }

.sf-overlay {
  position: fixed;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.45);
  -webkit-backdrop-filter: blur(6px);
  backdrop-filter: blur(6px);
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.2s ease;
}
.sf-overlay.sf-open { opacity: 1; pointer-events: auto; }

.sf-panel {
  position: relative;
  width: 300px;
  height: 600px;
  max-width: 100vw;
  max-height: 100vh;
  background: #000;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.45);
  transform: translateY(12px) scale(0.97);
  transition: transform 0.2s ease;
}
.sf-overlay.sf-open .sf-panel { transform: translateY(0) scale(1); }

::slotted(.sf-widget-container) {
  display: block;
  width: 100%;
  height: 100%;
}
/* When the modal is closed, the (still mounted) widget must not render nor intercept clicks */
::slotted(.sf-widget-container[hidden]) {
  display: none;
}

.sf-close {
  position: absolute;
  top: 10px;
  left: 10px;
  z-index: 10;
  width: 34px;
  height: 34px;
  border: none;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.55);
  color: #fff;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  -webkit-tap-highlight-color: transparent;
}
.sf-close:hover { background: rgba(0, 0, 0, 0.75); }
.sf-close:focus-visible { outline: 2px solid #fff; outline-offset: 1px; }

/* Mobile: the widget takes over the whole screen */
@media (max-width: 640px), (max-height: 640px) {
  .sf-panel {
    width: 100vw;
    width: 100dvw;
    height: 100vh;
    height: 100dvh;
    border-radius: 0;
  }
}
`;
}

/**
 * Initialize the Swipefinder floating launcher: a round button in the bottom-right
 * corner of the page that opens the Swipefinder app in a modal layer above the
 * publisher page (300x600 on desktop, fullscreen on mobile).
 *
 * The launcher UI is rendered inside a Shadow DOM so it does not clash with the
 * publisher page CSS. The widget itself is rendered into a slotted light-DOM
 * container so the regular SDK styles apply to it.
 *
 * @returns Launcher handle with open/close/destroy methods.
 */
export function initSwipeFinderLauncher(options: SwipeFinderLauncherOptions): SwipeFinderLauncher {
  const {
    buttonColor = DEFAULT_BUTTON_COLOR,
    zIndex = DEFAULT_Z_INDEX,
    destroyOnClose = false,
    autoOpen = false,
    ...widgetOptions
  } = options;

  if (!widgetOptions.finderId) {
    throw new Error('Swipefinder launcher: `finderId` is required.');
  }
  if (!widgetOptions.backendUrl) {
    throw new Error('Swipefinder launcher: `backendUrl` is required.');
  }
  if (document.getElementById(HOST_ID)) {
    throw new Error('Swipefinder launcher is already initialized on this page.');
  }

  // Host element + shadow root (style isolation)
  const host = document.createElement('div');
  host.id = HOST_ID;
  host.style.cssText = `all:initial;position:fixed;z-index:${zIndex};`;
  const shadow = host.attachShadow({ mode: 'open' });

  const style = document.createElement('style');
  style.textContent = buildShadowCss(buttonColor);

  const fab = document.createElement('button');
  fab.className = 'sf-fab';
  fab.type = 'button';
  fab.setAttribute('aria-label', 'Open Swipefinder');
  fab.setAttribute('aria-haspopup', 'dialog');
  fab.innerHTML = LOGO_SVG;

  const overlay = document.createElement('div');
  overlay.className = 'sf-overlay';
  overlay.setAttribute('aria-hidden', 'true');

  const panel = document.createElement('div');
  panel.className = 'sf-panel';
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-modal', 'true');
  panel.setAttribute('aria-label', 'Swipefinder');

  const closeBtn = document.createElement('button');
  closeBtn.className = 'sf-close';
  closeBtn.type = 'button';
  closeBtn.setAttribute('aria-label', 'Close Swipefinder');
  closeBtn.innerHTML = CLOSE_SVG;

  const slot = document.createElement('slot');
  panel.appendChild(slot);
  panel.appendChild(closeBtn);
  overlay.appendChild(panel);
  shadow.append(style, fab, overlay);

  // Light-DOM container slotted into the panel: the widget's own CSS
  // (injected into document.head by the SDK bundle) applies here as usual.
  const widgetContainer = document.createElement('div');
  widgetContainer.className = 'sf-widget-container';
  widgetContainer.hidden = true;
  host.appendChild(widgetContainer);

  document.body.appendChild(host);

  let open = false;
  let destroyed = false;
  let cleanupWidget: (() => void) | null = null;
  let previousBodyOverflow = '';

  const mountWidget = () => {
    if (!cleanupWidget) {
      cleanupWidget = initSwipeFinder({ ...widgetOptions, element: widgetContainer });
    }
  };

  const unmountWidget = () => {
    if (cleanupWidget) {
      cleanupWidget();
      cleanupWidget = null;
    }
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      event.stopPropagation();
      closeModal();
    }
  };

  const openModal = () => {
    if (destroyed || open) return;
    open = true;
    mountWidget();
    widgetContainer.hidden = false;
    overlay.classList.add('sf-open');
    overlay.setAttribute('aria-hidden', 'false');
    fab.classList.add('sf-hidden');
    previousBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKeyDown, true);
    closeBtn.focus();
  };

  const closeModal = () => {
    if (destroyed || !open) return;
    open = false;
    widgetContainer.hidden = true;
    overlay.classList.remove('sf-open');
    overlay.setAttribute('aria-hidden', 'true');
    fab.classList.remove('sf-hidden');
    document.body.style.overflow = previousBodyOverflow;
    document.removeEventListener('keydown', onKeyDown, true);
    if (destroyOnClose) {
      unmountWidget();
    }
    fab.focus();
  };

  const destroy = () => {
    if (destroyed) return;
    if (open) closeModal();
    destroyed = true;
    unmountWidget();
    host.remove();
  };

  fab.addEventListener('click', openModal);
  closeBtn.addEventListener('click', closeModal);
  // Clicking the blurred backdrop (but not the panel) closes the modal.
  // A click only counts when the press also *started* on the backdrop: a card
  // swipe that begins on the panel and is released outside it produces a
  // `click` targeted at the overlay, which must not close the Finder.
  // Captured so it still runs if the widget stops pointerdown propagation.
  let pressStartedOnBackdrop = false;
  overlay.addEventListener(
    'pointerdown',
    (event) => {
      pressStartedOnBackdrop = event.target === overlay;
    },
    true,
  );
  overlay.addEventListener('click', (event) => {
    const startedOnBackdrop = pressStartedOnBackdrop;
    pressStartedOnBackdrop = false;
    if (event.target === overlay && startedOnBackdrop) {
      closeModal();
    }
  });

  // Re-open automatically when the user returns from an article they opened
  // with "Read original" — the widget then restores that card's detail view.
  if (autoOpen || hasResumeState(widgetOptions.finderId)) {
    openModal();
  }

  return {
    open: openModal,
    close: closeModal,
    isOpen: () => open,
    destroy,
  };
}
