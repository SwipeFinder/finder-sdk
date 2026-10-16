import React, { useRef, useEffect, useState, useCallback } from 'react';
import { AdCard } from '../../../types/card';
import { ServedAd } from '../../../types/ad';
import { useData } from '../../../contexts/DataContext';
import { useAppState } from '../../../contexts/AppStateContext';
import styles from './AdWrapper.module.css';
import yesEmojiSrc from '../../../assets/emoji/regular/yes.svg';
import noEmojiSrc from '../../../assets/emoji/regular/no.svg';

/** Monotonic counter used to make ids inside injected snippets unique per injection. */
let externalSnippetInstanceCount = 0;

/** True when `char` may be part of an element id reference (so a match isn't a substring hit). */
function isIdChar(char: string | undefined): boolean {
  return char !== undefined && /[\w-]/.test(char);
}

/**
 * Replaces every standalone occurrence of `oldId` with `newId`. Plain `String.replace` can't be
 * used because ids routinely contain regex-special characters, and a naive replace would also
 * rewrite ids that merely *start* with `oldId` (e.g. `div-gpt-ad-1-0` inside `div-gpt-ad-1-01`).
 */
function replaceIdReferences(text: string, oldId: string, newId: string): string {
  let result = '';
  let searchFrom = 0;

  for (;;) {
    const index = text.indexOf(oldId, searchFrom);
    if (index === -1) break;
    const before = text[index - 1];
    const after = text[index + oldId.length];
    const isStandalone = !isIdChar(before) && !isIdChar(after);
    result += text.slice(searchFrom, index) + (isStandalone ? newId : oldId);
    searchFrom = index + oldId.length;
  }

  return result + text.slice(searchFrom);
}

/**
 * Rewrites every id declared inside the parsed snippet to an instance-unique one, updating all
 * references to it (inline script bodies and attribute values such as `for`/`data-*`).
 *
 * Ad snippets ship with hardcoded container ids (e.g. Google's `div-gpt-ad-1789478551187-0`).
 * Injecting the same snippet on a second ad card would otherwise duplicate that id in the
 * document and make the provider fail: GPT keeps a global registry of slot ⇄ div associations,
 * so `defineSlot` rejects the second call with "Div element ... is already associated with
 * another slot" and the follow-up `.addService()` then throws on `null`.
 *
 * Returns the list of new ids so they can be released on unmount.
 */
function uniquifySnippetIds(fragment: DocumentFragment): string[] {
  const suffix = `-sf${(externalSnippetInstanceCount += 1)}`;
  const elementsWithId = Array.from(fragment.querySelectorAll<HTMLElement>('[id]'));
  const renames = elementsWithId
    .map((element) => ({ element, oldId: element.id, newId: `${element.id}${suffix}` }))
    .filter(({ oldId }) => oldId !== '');

  renames.forEach(({ element, newId }) => {
    element.id = newId;
  });

  if (renames.length > 0) {
    const allElements = Array.from(fragment.querySelectorAll<HTMLElement>('*'));
    allElements.forEach((element) => {
      const isScript = element instanceof HTMLScriptElement;
      if (isScript && element.textContent) {
        element.textContent = renames.reduce(
          (text, { oldId, newId }) => replaceIdReferences(text, oldId, newId),
          element.textContent,
        );
      }
      Array.from(element.attributes).forEach((attr) => {
        if (attr.name === 'id') return;
        const updated = renames.reduce(
          (value, { oldId, newId }) => replaceIdReferences(value, oldId, newId),
          attr.value,
        );
        if (updated !== attr.value) element.setAttribute(attr.name, updated);
      });
    });
  }

  return renames.map(({ newId }) => newId);
}

/**
 * Releases provider-side state tied to `slotIds` so the ids don't leak once the card is gone.
 * Currently covers Google Publisher Tag, whose slot registry lives on `window.googletag` and
 * survives the removal of the slot's div — leaving it behind would keep the global slot count
 * (and memory) growing for every ad card the user swipes through.
 */
function releaseExternalSlots(slotIds: string[]): void {
  if (slotIds.length === 0) return;
  const googletag = (window as unknown as { googletag?: GoogleTagLike }).googletag;
  if (!googletag?.cmd) return;

  googletag.cmd.push(() => {
    try {
      const pubads = googletag.pubads?.();
      const slots = pubads?.getSlots?.() ?? [];
      const ownSlots = slots.filter((slot) => slotIds.includes(slot.getSlotElementId()));
      if (ownSlots.length > 0) googletag.destroySlots?.(ownSlots);
    } catch {
      // Provider cleanup is best-effort; never break card teardown over it.
    }
  });
}

interface GoogleTagLike {
  cmd?: { push: (fn: () => void) => void };
  pubads?: () => { getSlots?: () => { getSlotElementId: () => string }[] } | undefined;
  destroySlots?: (slots: unknown[]) => void;
}

/**
 * Absolute URLs of external scripts (`<script src>`) already injected by any ad card.
 *
 * Every ad card runs its own copy of the snippet, but provider libraries (gpt.js, Storylines
 * SDK, …) are page-level singletons meant to be loaded once. Re-executing them corrupts their
 * global state — e.g. the Storylines SDK re-runs its `adsSdk.cmd` queue and then throws
 * "Cannot redefine property: push", leaving `window.adsSdk` half-initialised. Removing the
 * card's DOM doesn't unload a script, so this registry outlives the cards that added them.
 */
const loadedExternalScripts = new Set<string>();

function resolveScriptSrc(script: HTMLScriptElement): string | null {
  const src = script.getAttribute('src');
  if (!src) return null;
  try {
    return new URL(src, document.baseURI).href;
  } catch {
    return src;
  }
}

/** True if `src` was already injected by an ad card or is loaded by the host page itself. */
function isExternalScriptLoaded(src: string): boolean {
  if (loadedExternalScripts.has(src)) return true;
  return Array.from(document.scripts).some((script) => script.src === src);
}

/**
 * Injects an HTML snippet (e.g. a Google Ads ad tag) into `container`, executing any
 * <script> tags it contains. Returns a cleanup function that tears the snippet down.
 * By default external scripts are loaded only once per page (see `loadedExternalScripts`);
 * with `reloadScripts` they're re-injected every time, for self-contained ad tags that render
 * next to their own <script> element (e.g. Viralize). Inline scripts run for every injection.
 *
 * Note: assigning to `innerHTML` (or React's `dangerouslySetInnerHTML`) never executes
 * embedded <script> tags — this is a browser security restriction, not a React limitation.
 * To actually run them, each <script> must be recreated via `document.createElement('script')`
 * and appended to a live document node.
 */
function injectExternalSnippet(
  container: HTMLElement,
  html: string,
  reloadScripts = false,
): () => void {
  container.innerHTML = '';
  // <template> parses the markup without executing scripts or fetching resources,
  // giving us an inert tree we can walk and selectively re-create.
  const template = document.createElement('template');
  template.innerHTML = html;

  const slotIds = uniquifySnippetIds(template.content);

  Array.from(template.content.childNodes).forEach((node) => {
    if (node instanceof HTMLScriptElement) {
      const src = resolveScriptSrc(node);
      if (src !== null && !reloadScripts && isExternalScriptLoaded(src)) return;
      const script = document.createElement('script');
      if (src !== null && !reloadScripts) {
        loadedExternalScripts.add(src);
        // Allow a later card to retry if the provider's script failed to load.
        script.addEventListener('error', () => loadedExternalScripts.delete(src), { once: true });
      }
      Array.from(node.attributes).forEach((attr) => script.setAttribute(attr.name, attr.value));
      script.textContent = node.textContent;
      container.appendChild(script);
    } else {
      container.appendChild(node.cloneNode(true));
    }
  });

  return () => {
    releaseExternalSlots(slotIds);
    container.innerHTML = '';
  };
}

/**
 * Keeps an externally-injected creative fully visible inside a dynamically sized card.
 *
 * External snippets request a *fixed* creative size (e.g. GPT's `defineSlot(..., [371, 660])`)
 * and the provider renders its iframe at exactly that size, no matter how big the card is.
 * Because the card's dimensions depend on the host page / viewport, the creative is routinely
 * larger than the slot, and the overflow is simply not visible (or smaller, leaving gaps).
 *
 * Since the creative lives in a cross-origin iframe, its internal layout can't be reflowed from
 * here; the only reliable, provider-agnostic fix is to scale the rendered result down (or up) to
 * fit, preserving its aspect ratio — the same "contain" behaviour used for image/video assets.
 *
 * `scaler` is measured at its natural (unscaled) size because a CSS transform doesn't affect
 * layout metrics, so `offsetWidth/offsetHeight` always report the creative's intrinsic size.
 *
 * Returns a teardown function for the observers it installs.
 */
function observeExternalFit(section: HTMLElement, scaler: HTMLElement): () => void {
  let frame = 0;
  let lastTransform = '';

  const applyFit = () => {
    frame = 0;
    const availableWidth = section.clientWidth;
    const availableHeight = section.clientHeight;
    const adWidth = scaler.offsetWidth;
    const adHeight = scaler.offsetHeight;
    if (!availableWidth || !availableHeight || !adWidth || !adHeight) return;

    const scale = Math.min(availableWidth / adWidth, availableHeight / adHeight);
    const transform = `translate(-50%, -50%) scale(${scale})`;
    // Writing the same value would still emit a mutation record and re-trigger this callback.
    if (transform === lastTransform) return;
    lastTransform = transform;
    scaler.style.transform = transform;
  };

  const schedule = () => {
    if (frame !== 0) return;
    frame = requestAnimationFrame(applyFit);
  };

  // The creative's size isn't known up front: the provider injects (and resizes) its iframe
  // asynchronously, and the card itself resizes with the viewport.
  const resizeObserver =
    typeof ResizeObserver !== 'undefined' ? new ResizeObserver(schedule) : null;
  resizeObserver?.observe(section);
  resizeObserver?.observe(scaler);

  const mutationObserver =
    typeof MutationObserver !== 'undefined' ? new MutationObserver(schedule) : null;
  mutationObserver?.observe(scaler, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['style', 'width', 'height'],
  });

  schedule();

  return () => {
    if (frame !== 0) cancelAnimationFrame(frame);
    resizeObserver?.disconnect();
    mutationObserver?.disconnect();
    scaler.style.transform = '';
  };
}

/**
 * Optional hooks an external snippet may define on `window` to cooperate with the card stack:
 * - `finderAdSetSize(cardWidth, cardHeight)` — called while the card is still hidden underneath
 *   the top card (and again whenever the ad area resizes), so the creative can lay itself out.
 * - `finderAdPlay()` — called once the card reaches the top of the stack, so the creative only
 *   starts playing when the user can actually see it.
 * The app in turn exposes `window.finderAdFailed(target?)` to the snippet (see below).
 */
interface FinderAdApi {
  setSize?: (cardWidth: number, cardHeight: number) => void;
  play?: () => void;
}

interface FinderAdWindow {
  finderAdSetSize?: unknown;
  finderAdPlay?: unknown;
}

function readGlobalAdApi(): FinderAdApi {
  const win = window as unknown as FinderAdWindow;
  return {
    setSize: typeof win.finderAdSetSize === 'function' ? (win.finderAdSetSize as FinderAdApi['setSize']) : undefined,
    play: typeof win.finderAdPlay === 'function' ? (win.finderAdPlay as FinderAdApi['play']) : undefined,
  };
}

/** How often (ms) and how many times to look for hooks a snippet defines asynchronously. */
const AD_API_POLL_INTERVAL_MS = 100;
const AD_API_POLL_MAX_ATTEMPTS = 50;

/**
 * Ad cards with an injected external snippet, keyed by the element the snippet renders into.
 * Backs `window.finderAdFailed`, which — unlike the other hooks — is defined by the app and
 * called by the snippet, so it's a single page-global function that has to work out which
 * card the call is about.
 */
const failedAdHandlers = new Map<HTMLElement, () => void>();

/**
 * `window.finderAdFailed(target?)` — lets a snippet report that it has nothing to show (no fill,
 * provider error, …) so the card is dropped from the stack instead of staying blank.
 * `target` is an element inside the snippet (or its id), e.g. the ad slot container. It may be
 * omitted only while a single ad card is mounted, otherwise the call is ambiguous and ignored.
 */
function finderAdFailed(target?: Element | string | null): void {
  const element = typeof target === 'string' ? document.getElementById(target) : target;
  if (element) {
    for (const [container, handler] of failedAdHandlers) {
      if (container.contains(element)) {
        handler();
        return;
      }
    }
  }
  if (target == null && failedAdHandlers.size === 1) {
    failedAdHandlers.values().next().value?.();
    return;
  }
  console.warn('finderAdFailed: could not determine which ad card failed', target);
}

/** Returns our document's child frame `source` belongs to (itself or an ancestor), if any. */
function findOwnChildFrame(source: MessageEventSource | null): Window | null {
  if (!source || !('parent' in source)) return null;
  let current = source as Window;
  // Cross-origin frames still expose `parent`, so the chain can be walked without access errors
  for (let depth = 0; depth < 20 && current !== current.parent; depth++) {
    if (current.parent === window) return current;
    current = current.parent;
  }
  return null;
}

/** True if the window belongs to an iframe inside one of the external ad containers. */
function isFromExternalAd(source: MessageEventSource | null): boolean {
  const childFrame = findOwnChildFrame(source);
  if (!childFrame) return false;
  for (const container of failedAdHandlers.keys()) {
    for (const iframe of Array.from(container.querySelectorAll('iframe'))) {
      if (iframe.contentWindow === childFrame) return true;
    }
  }
  return false;
}

let topMessageRelayInstalled = false;

/**
 * Some creatives message `window.top` to reach the ad SDK of the snippet (e.g. SeenThis /
 * Storylines posts its `vertical-ad-init` handshake there). When the finder itself is embedded
 * in an iframe, top is the host page, the SDK in our frame never hears back and the ad reports
 * itself unresponsive, so its card gets dropped. If top is same-origin, forward messages coming
 * from external ad frames to our window, keeping `source` so replies still reach the creative.
 */
function installTopMessageRelay(): void {
  if (topMessageRelayInstalled || window === window.top || !window.top) return;
  const top = window.top;
  try {
    // Throws for a cross-origin top, which can't be listened to
    void top.document;
  } catch {
    return;
  }
  topMessageRelayInstalled = true;
  top.addEventListener('message', (event: MessageEvent) => {
    if (!isFromExternalAd(event.source)) return;
    window.dispatchEvent(new MessageEvent('message', {
      data: event.data,
      origin: event.origin,
      lastEventId: event.lastEventId,
      source: event.source,
      ports: Array.from(event.ports),
    }));
  });
}

function registerFailedAdHandler(container: HTMLElement, handler: () => void): () => void {
  (window as unknown as { finderAdFailed?: typeof finderAdFailed }).finderAdFailed = finderAdFailed;
  installTopMessageRelay();
  failedAdHandlers.set(container, handler);
  return () => {
    if (failedAdHandlers.get(container) === handler) failedAdHandlers.delete(container);
  };
}

/**
 * How long (ms) after injection an external snippet has to render something before its card is
 * dropped. Safety net for snippets that never report failure themselves via `finderAdFailed` —
 * e.g. the provider's script was blocked (ad blocker, CSP, network), so no event ever fires and
 * the card would otherwise stay blank forever. Kept generous so slow fills aren't cut off.
 */
const EXTERNAL_AD_RENDER_TIMEOUT_MS = 15000;

const RENDERED_CONTENT_SELECTOR = 'iframe, img, video, canvas, object, embed, svg';

/** True if the snippet has rendered any visible creative content (provider iframe, image, …). */
function hasRenderedContent(container: HTMLElement): boolean {
  return Array.from(container.querySelectorAll(RENDERED_CONTENT_SELECTOR)).some((element) => {
    const rect = element.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  });
}

/** Pointer travel (px) below which a gesture on the ad shield counts as a tap, not a drag. */
const SHIELD_TAP_THRESHOLD = 10;

/**
 * How long (ms) the shield stays transparent to pointer events after a touch tap, so the
 * browser-synthesised click can land on the ad iframe. Mobile browsers emit that click
 * up to ~300ms after `touchend`; the extra margin covers slower devices.
 *
 * This click-through trick only works on browsers that re-hit-test when synthesising the
 * click (Chromium/Android). WebKit (all iOS browsers) binds the click target to the element
 * hit at `touchstart`, so on iOS the first tap can never be forwarded to the iframe —
 * verified empirically against WebKit: lowering the shield via pointer-events, visibility,
 * display or removal, at touchstart or touchend, never redirects the synthesised click.
 */
const SHIELD_CLICK_THROUGH_MS = 700;

/**
 * iOS unlock window (ms). Since the first tap can't be passed through on WebKit (see above),
 * it acts as an "unlock": the shield stays down long enough for the user's natural follow-up
 * tap to land on the creative natively. Must comfortably cover the typical delay of a second
 * tap after the first one appears to do nothing (~1-2s).
 */
const SHIELD_IOS_UNLOCK_MS = 2500;

/** All iOS browsers run WebKit; `MacIntel` + touch identifies iPadOS masquerading as macOS. */
const IS_IOS =
  typeof navigator !== 'undefined' &&
  (/iP(hone|ad|od)/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));

/**
 * How long (ms) the shield stays disabled after a mouse click "unlocks" the ad. Unlike touch,
 * a mouse click can't be replayed onto the iframe (it needs a real mousedown+mouseup inside
 * it), so the first click only lowers the shield and the user's next click within this window
 * reaches the creative natively. Afterwards the shield re-arms so swiping keeps working.
 */
const SHIELD_MOUSE_UNLOCK_MS = 1500;

export interface AdWrapperProps {
  card: AdCard;
  /** Whether this card is the active (top) card */
  isActive?: boolean;
  /** Called when the ad is clicked (not dragged) */
  onAdClick?: () => void;
  /** Called when the user rates the ad positively (triggers right swipe) */
  onSwipeRight?: () => void;
  /** Called when the user rates the ad negatively (triggers left swipe) */
  onSwipeLeft?: () => void;
  /** Whether to show the "Rate this ad" swipe buttons. Mirrors the visibility of the
   *  default swipe buttons on regular cards (e.g. hidden when buttonStyle is 'none'),
   *  so users are still able to swipe via gesture even when it's false. */
  showRatingButtons?: boolean;
}

/**
 * AdWrapper - Fetches and renders an ad card asset (image, video or external snippet) on mount.
 * The /serve endpoint is called when this component mounts (i.e., when the ad enters the
 * rendered card stack, before it reaches the top), so the creative is preloaded. The
 * impression event is only sent once the card actually becomes active.
 * Clicking the card opens the ad's target URL in a new tab.
 */
export const AdWrapper: React.FC<AdWrapperProps> = ({ card, isActive = false, onAdClick, onSwipeRight, onSwipeLeft, showRatingButtons = true }) => {
  const { serveAd, sendCampaignEvent } = useData();
  const { removeAdCards, removeAdCard, isAnimating } = useAppState();
  const [ad, setAd] = useState<ServedAd | null>(null);
  const [limitReached, setLimitReached] = useState(false);
  const [adFailed, setAdFailed] = useState(false);
  const pointerStartRef = useRef<{ x: number; y: number } | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const externalSectionRef = useRef<HTMLDivElement>(null);
  const externalContainerRef = useRef<HTMLDivElement>(null);
  const externalSnippetInjectedRef = useRef(false);
  const impressionSentRef = useRef(false);
  const isActiveRef = useRef(isActive);
  const shieldRef = useRef<HTMLDivElement>(null);
  const shieldStartRef = useRef<{ x: number; y: number } | null>(null);
  const shieldDraggedRef = useRef(false);
  const shieldRestoreTimerRef = useRef<number | null>(null);
  /** Hooks (finderAdSetSize / finderAdPlay) defined by *this* card's snippet. */
  const adApiRef = useRef<FinderAdApi>({});
  /** Hooks already present on `window` before this snippet ran (i.e. owned by another card). */
  const adApiBaselineRef = useRef<FinderAdApi>({});
  const lastSentSizeRef = useRef<{ width: number; height: number } | null>(null);
  const adPlayedRef = useRef(false);

  useEffect(() => {
    isActiveRef.current = isActive;
  }, [isActive]);

  // Inject (and execute) the external snippet as soon as the ad data is available, even while
  // this card is still waiting underneath the top card. SwipeableFeed mounts the next card(s)
  // of the stack in advance at full size, so the creative has time to load and is already
  // rendered by the time the card on top is swiped away — no black placeholder flash.
  // The cleanup releases the provider's slot (and the unique ids it was bound to) when the
  // card unmounts, so swiping through many ad cards doesn't leak provider state.
  useEffect(() => {
    if (!ad || ad.type !== 'external') return;
    if (externalSnippetInjectedRef.current) return;
    const container = externalContainerRef.current;
    if (!container) return;
    externalSnippetInjectedRef.current = true;
    // The hooks are page-global, so another ad card's snippet may already have defined them.
    // Remember those, and pin the ones this snippet defines (inline scripts run synchronously
    // on append), so a snippet injected later on another card can't redirect our calls.
    const baseline = readGlobalAdApi();
    const unregisterFailure = registerFailedAdHandler(container, () => setAdFailed(true));
    const cleanup = injectExternalSnippet(container, ad.externalSnippet, ad.reloadScriptsPerCard);
    const checkRendered = () => {
      // Can't judge while the widget itself isn't laid out (e.g. launcher modal closed).
      if (container.getClientRects().length === 0) {
        renderTimer = window.setTimeout(checkRendered, EXTERNAL_AD_RENDER_TIMEOUT_MS);
        return;
      }
      if (!hasRenderedContent(container)) {
        console.warn('External ad snippet rendered nothing in time; dropping the ad card');
        setAdFailed(true);
      }
    };
    let renderTimer = window.setTimeout(checkRendered, EXTERNAL_AD_RENDER_TIMEOUT_MS);
    const current = readGlobalAdApi();
    adApiBaselineRef.current = baseline;
    adApiRef.current = {
      setSize: current.setSize !== baseline.setSize ? current.setSize : undefined,
      play: current.play !== baseline.play ? current.play : undefined,
    };
    lastSentSizeRef.current = null;
    adPlayedRef.current = false;
    return () => {
      window.clearTimeout(renderTimer);
      externalSnippetInjectedRef.current = false;
      // Drop the globals if they're still ours, so they aren't mistaken for another card's.
      const win = window as unknown as FinderAdWindow;
      const own = adApiRef.current;
      if (own.setSize && win.finderAdSetSize === own.setSize) delete win.finderAdSetSize;
      if (own.play && win.finderAdPlay === own.play) delete win.finderAdPlay;
      adApiRef.current = {};
      adApiBaselineRef.current = {};
      unregisterFailure();
      cleanup();
    };
  }, [ad]);

  // Drop the card once its snippet reports it has nothing to show. Deferred while a swipe is in
  // progress: the pending swipe advances from the pre-removal index, and the card being swiped
  // away (possibly this one) is leaving anyway.
  useEffect(() => {
    if (adFailed && !isAnimating) removeAdCard(card.id);
  }, [adFailed, isAnimating, removeAdCard, card.id]);

  /**
   * Returns this card's snippet hooks. Hooks defined asynchronously (e.g. by an external script
   * the snippet loads) are picked up lazily — as long as they differ from what was on `window`
   * before injection — and pinned from then on.
   */
  const resolveAdApi = useCallback((): FinderAdApi => {
    const own = adApiRef.current;
    const baseline = adApiBaselineRef.current;
    if (!own.setSize || !own.play) {
      const current = readGlobalAdApi();
      if (!own.setSize && current.setSize && current.setSize !== baseline.setSize) own.setSize = current.setSize;
      if (!own.play && current.play && current.play !== baseline.play) own.play = current.play;
    }
    return own;
  }, []);

  /** Calls `finderAdSetSize` with the ad area's size, if defined and the size changed. */
  const sendAdSize = useCallback(() => {
    const setSize = resolveAdApi().setSize;
    const section = externalSectionRef.current;
    if (!setSize || !section) return false;
    const width = section.clientWidth;
    const height = section.clientHeight;
    if (!width || !height) return false;
    const last = lastSentSizeRef.current;
    if (last && last.width === width && last.height === height) return true;
    lastSentSizeRef.current = { width, height };
    try {
      setSize(width, height);
    } catch (error) {
      console.warn('finderAdSetSize failed:', error);
    }
    return true;
  }, [resolveAdApi]);

  /** Calls `finderAdPlay` once, if defined, always preceded by an up-to-date `finderAdSetSize`. */
  const playAd = useCallback(() => {
    if (adPlayedRef.current) return true;
    const play = resolveAdApi().play;
    if (!play) return false;
    sendAdSize();
    adPlayedRef.current = true;
    try {
      play();
    } catch (error) {
      console.warn('finderAdPlay failed:', error);
    }
    return true;
  }, [resolveAdApi, sendAdSize]);

  // Drive the snippet hooks: size the creative while the card is still covered by the card on
  // top, and start playback only once it becomes the top card. Must run after the injection
  // effect above. Polls briefly for hooks the snippet defines asynchronously.
  useEffect(() => {
    if (!ad || ad.type !== 'external' || !externalSnippetInjectedRef.current) return;

    let attempts = 0;
    let timer: number | null = null;
    const tick = () => {
      timer = null;
      const sized = sendAdSize();
      const done = isActive ? playAd() : sized;
      attempts += 1;
      if (!done && attempts < AD_API_POLL_MAX_ATTEMPTS) {
        timer = window.setTimeout(tick, AD_API_POLL_INTERVAL_MS);
      }
    };
    tick();

    return () => {
      if (timer !== null) window.clearTimeout(timer);
    };
  }, [ad, isActive, sendAdSize, playAd]);

  // Keep the snippet informed when the ad area resizes (viewport / host layout changes).
  useEffect(() => {
    if (!ad || ad.type !== 'external') return;
    const section = externalSectionRef.current;
    if (!section || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => {
      if (lastSentSizeRef.current) sendAdSize();
    });
    observer.observe(section);
    return () => observer.disconnect();
  }, [ad, sendAdSize]);

  // Scale the rendered creative to fit the card. Runs alongside the injection effect (not
  // inside it) so the observers survive re-renders and keep tracking the provider's own
  // asynchronous resizes as well as viewport/card size changes.
  useEffect(() => {
    if (!ad || ad.type !== 'external') return;
    const section = externalSectionRef.current;
    const scaler = externalContainerRef.current;
    if (!section || !scaler) return;
    return observeExternalFit(section, scaler);
  }, [ad]);

  useEffect(() => {
    serveAd(card.campaignId).then((result) => {
      if (result === 'limit_reached') {
        setLimitReached(true);
        removeAdCards();
        return;
      }
      setAd(result);
      // If already visible when ad data arrives, send impression immediately
      if (result && isActiveRef.current && !impressionSentRef.current) {
        impressionSentRef.current = true;
        // External ads have no per-ad id from the backend; use the campaignId instead
        sendCampaignEvent(card.campaignId, 'impression', result.type === 'internal' ? result.id : card.campaignId);
      }
    });
  }, [card.campaignId, serveAd, sendCampaignEvent, removeAdCards]);

  // Send impression when card becomes active and ad is already loaded
  useEffect(() => {
    if (isActive && ad && !impressionSentRef.current) {
      impressionSentRef.current = true;
      sendCampaignEvent(card.campaignId, 'impression', ad.type === 'internal' ? ad.id : card.campaignId);
    }
  }, [isActive, ad, card.campaignId, sendCampaignEvent]);

  // Play video when card becomes active, pause when it goes to background
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (isActive) {
      video.currentTime = 0;
      video.play().catch(() => {
        // Autoplay may be blocked; muted attribute should allow it
      });
    } else {
      video.pause();
    }
  }, [isActive]);

  const handlePointerDown = (e: React.PointerEvent) => {
    pointerStartRef.current = { x: e.clientX, y: e.clientY };
  };

  const clearShieldRestoreTimer = useCallback(() => {
    if (shieldRestoreTimerRef.current !== null) {
      window.clearTimeout(shieldRestoreTimerRef.current);
      shieldRestoreTimerRef.current = null;
    }
  }, []);

  // Restore the shield when the card is torn down or stops being the top card, so a card
  // that was tapped right before it swiped away doesn't come back click-through.
  useEffect(() => {
    if (!isActive && shieldRef.current) {
      clearShieldRestoreTimer();
      shieldRef.current.style.pointerEvents = '';
    }
  }, [isActive, clearShieldRestoreTimer]);

  useEffect(() => clearShieldRestoreTimer, [clearShieldRestoreTimer]);

  /** Lowers the shield for `duration` ms so pointer events hit-test onto the ad iframe. */
  const lowerShield = useCallback((duration: number) => {
    const shield = shieldRef.current;
    if (!shield) return;
    clearShieldRestoreTimer();
    shield.style.pointerEvents = 'none';
    shieldRestoreTimerRef.current = window.setTimeout(() => {
      shieldRestoreTimerRef.current = null;
      if (shieldRef.current) shieldRef.current.style.pointerEvents = '';
    }, duration);
  }, [clearShieldRestoreTimer]);

  const handleShieldTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    if (!touch) return;
    clearShieldRestoreTimer();
    shieldStartRef.current = { x: touch.clientX, y: touch.clientY };
    shieldDraggedRef.current = false;
  };

  const handleShieldTouchMove = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    const start = shieldStartRef.current;
    if (!touch || !start || shieldDraggedRef.current) return;
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.sqrt(dx * dx + dy * dy) > SHIELD_TAP_THRESHOLD) {
      shieldDraggedRef.current = true;
    }
  };

  const handleShieldTouchEnd = () => {
    const wasDrag = shieldDraggedRef.current;
    shieldStartRef.current = null;
    shieldDraggedRef.current = false;
    if (wasDrag) return;

    // A tap. Chromium/Android: step out of the way so the click the browser synthesises
    // right after `touchend` hit-tests onto the ad iframe — a single tap registers.
    // WebKit/iOS: that synthesised click is bound to the shield regardless (see constants
    // above), so the tap instead unlocks the ad for a longer window and the user's
    // follow-up tap reaches the creative natively.
    lowerShield(IS_IOS ? SHIELD_IOS_UNLOCK_MS : SHIELD_CLICK_THROUGH_MS);
  };

  const handleShieldMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return;
    clearShieldRestoreTimer();
    shieldStartRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleShieldClick = (e: React.MouseEvent) => {
    const start = shieldStartRef.current;
    shieldStartRef.current = null;
    if (!start) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (Math.sqrt(dx * dx + dy * dy) > SHIELD_TAP_THRESHOLD) return; // drag → it was a swipe

    // A mouse click can't be replayed onto the cross-origin iframe (unlike the
    // touch case there is no delayed synthesised click to exploit), so the first
    // click "unlocks" the ad: the shield is lowered and the user's next click
    // lands on the creative natively. The shield re-arms shortly after.
    lowerShield(SHIELD_MOUSE_UNLOCK_MS);
  };

  // Re-arm the shield as soon as the mouse leaves the ad area, so an unlocked card
  // doesn't stay swipe-dead when the user moves on. Attached to the container because
  // the shield itself has pointer-events: none while unlocked.
  const handleContainerMouseLeave = () => {
    if (shieldRestoreTimerRef.current !== null) {
      clearShieldRestoreTimer();
      if (shieldRef.current) shieldRef.current.style.pointerEvents = '';
    }
  };

  const handleClick = (e: React.MouseEvent) => {
    if (!pointerStartRef.current) return;
    const dx = e.clientX - pointerStartRef.current.x;
    const dy = e.clientY - pointerStartRef.current.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    // Only treat as a click if the pointer moved less than 10px
    if (dist < 10 && ad && ad.type === 'internal') {
      e.stopPropagation();
      sendCampaignEvent(card.campaignId, 'click', ad.id);
      window.open(ad.targetUrl, '_blank', 'noopener,noreferrer');
      if (onAdClick) onAdClick();
    }
  };

  if (limitReached) {
    return null;
  }

  if (!ad) {
    return <div className={styles.adCard} />;
  }

  return (
    <div className={styles.adCard} id={card.id}>
      {ad.type === 'external' ? (
        // External campaigns (e.g. Google Ads) render their own snippet, which handles its own clicks/tracking.
        // The extra `adExternalContainer` wrapper is a positioned ancestor (position: relative) that Google's
        // "fluid"/responsive ad script latches onto to set its `height: auto !important` — without it, Google
        // walks up the DOM to the nearest positioned ancestor, which is `.adCard` (position: absolute), and
        // collapses the whole card's height instead of just the ad slot.
        // The snippet itself is injected (via injectExternalSnippet, see effect above) as soon as the ad data
        // arrives — typically while this card is still the next one in the stack — so it's ready when revealed.
        <div className={styles.adExternalContainer} onMouseLeave={handleContainerMouseLeave}>
          {/* The snippet is injected into the inner "scaler", which is measured at its natural
              size and then transform-scaled to fit the card — see observeExternalFit above. */}
          <div ref={externalSectionRef} className={styles.adExternalSection}>
            <div ref={externalContainerRef} className={styles.adExternalScaler} />
          </div>
          {/* Transparent gesture catchers layered over the provider's (cross-origin) iframe,
              which would otherwise swallow the swipe. The edge gutters stay active even while
              the shield is unlocked, so a swipe from the card edges always works. They cover only
              the top 70% of the ad, so the bottom (where CTAs usually are) takes taps directly.
              See AdWrapper.module.css. */}
          <div className={`${styles.adSwipeGutter} ${styles.adSwipeGutterLeft}`} aria-hidden="true" />
          <div className={`${styles.adSwipeGutter} ${styles.adSwipeGutterRight}`} aria-hidden="true" />
          <div
            ref={shieldRef}
            className={styles.adSwipeShield}
            aria-hidden="true"
            onTouchStart={handleShieldTouchStart}
            onTouchMove={handleShieldTouchMove}
            onTouchEnd={handleShieldTouchEnd}
            onTouchCancel={handleShieldTouchEnd}
            onMouseDown={handleShieldMouseDown}
            onClick={handleShieldClick}
          />
        </div>
      ) : (
        /* Asset section — clicking opens the ad's target URL */
        <div
          className={styles.adAssetSection}
          onPointerDown={handlePointerDown}
          onClick={handleClick}
        >
          {ad.assetType === 'video' ? (
            <video
              ref={videoRef}
              className={styles.adAsset}
              src={ad.assetUrl}
              muted
              loop
              playsInline
            />
          ) : (
            <img
              className={styles.adAsset}
              src={ad.assetUrl}
              alt={ad.name}
            />
          )}
        </div>
      )}

      {/* Rating section — Yes / No buttons trigger a swipe. Hidden when the default
          swipe buttons are hidden (e.g. buttonStyle 'none'), leaving swipe gesture as the
          only way to advance, matching regular cards' behavior. */}
      {showRatingButtons && (
        <div className={styles.adRatingSection}>
          <span className={styles.adRatingText}>Rate this ad</span>
          <div className={styles.adRatingButtons}>
            <button
              className={styles.adRatingButton}
              onMouseDown={(e) => e.stopPropagation()}
              onTouchStart={(e) => e.stopPropagation()}
              onClick={(e) => { e.stopPropagation(); onSwipeRight?.(); }}
              aria-label="Yes"
            >
              <img src={yesEmojiSrc} alt="Yes" />
            </button>
            <button
              className={styles.adRatingButton}
              onMouseDown={(e) => e.stopPropagation()}
              onTouchStart={(e) => e.stopPropagation()}
              onClick={(e) => { e.stopPropagation(); onSwipeLeft?.(); }}
              aria-label="No"
            >
              <img src={noEmojiSrc} alt="No" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
