import { Card } from '../types/card';
import { Location } from '../types/location';
import { ViewKey } from '../components/views/viewRegistry';

/**
 * Persists the "where the user was" state right before the widget navigates the
 * current tab away to an external article ("Read original"). When the user hits
 * the browser back button the widget boots again on the publisher page, picks
 * this state up and re-opens the card detail view the user came from.
 *
 * sessionStorage is used first because it is scoped to the tab that performed
 * the navigation (exactly the tab the user comes back to) and is cleared when
 * the tab is closed. localStorage is only a fallback for browsers/contexts
 * where sessionStorage is unavailable.
 */

const KEY_PREFIX = 'swipefinder:resume';

/** How long a pending resume state stays valid (2 hours). */
const TTL_MS = 2 * 60 * 60 * 1000;

export interface ResumeState {
  /** Card whose detail view was open when the user left */
  card: Card;
  /** Location associated with the card, if any */
  location: Location | null;
  /** Top-level view that was active behind the detail overlay */
  view?: ViewKey;
  /** External URL the user was sent to */
  url?: string;
  /** Page the widget was embedded on (used to avoid restoring on other pages) */
  pageUrl: string;
  /** Epoch millis of when the state was stored */
  savedAt: number;
}

export interface SaveResumeStateInput {
  finderId?: string | null;
  card: Card;
  location?: Location | null;
  view?: ViewKey;
  url?: string;
}

function storageKey(finderId?: string | null): string {
  return finderId ? `${KEY_PREFIX}:${finderId}` : KEY_PREFIX;
}

/** Storages to use, in priority order. Access is guarded — it can throw when cookies/storage are blocked. */
function getStorages(): Storage[] {
  if (typeof window === 'undefined') return [];
  const storages: Storage[] = [];
  try {
    if (window.sessionStorage) storages.push(window.sessionStorage);
  } catch {
    /* storage blocked */
  }
  try {
    if (window.localStorage) storages.push(window.localStorage);
  } catch {
    /* storage blocked */
  }
  return storages;
}

/** Current page URL without the hash, so in-page anchors don't invalidate the state. */
function currentPageUrl(): string {
  if (typeof window === 'undefined') return '';
  const { origin, pathname, search } = window.location;
  return `${origin}${pathname}${search}`;
}

function isFresh(state: ResumeState): boolean {
  return (
    typeof state.savedAt === 'number' &&
    Date.now() - state.savedAt <= TTL_MS &&
    state.pageUrl === currentPageUrl() &&
    !!state.card
  );
}

function read(finderId?: string | null): ResumeState | null {
  const key = storageKey(finderId);
  for (const storage of getStorages()) {
    try {
      const raw = storage.getItem(key);
      if (!raw) continue;
      const parsed = JSON.parse(raw) as ResumeState;
      if (isFresh(parsed)) return parsed;
      storage.removeItem(key);
    } catch {
      /* ignore unreadable entries */
    }
  }
  return null;
}

/**
 * Store the state to come back to. Called right before navigating the tab away
 * to an external article.
 */
export function saveResumeState({
  finderId,
  card,
  location = null,
  view,
  url,
}: SaveResumeStateInput): void {
  if (!card) return;
  const state: ResumeState = {
    card,
    location,
    view,
    url,
    pageUrl: currentPageUrl(),
    savedAt: Date.now(),
  };
  const key = storageKey(finderId);
  let payload: string;
  try {
    payload = JSON.stringify(state);
  } catch {
    return;
  }
  for (const storage of getStorages()) {
    try {
      storage.setItem(key, payload);
      return;
    } catch {
      /* quota or blocked storage — try the next one */
    }
  }
}

/** Whether a valid resume state exists for this finder on this page. */
export function hasResumeState(finderId?: string | null): boolean {
  return read(finderId) !== null;
}

/** Read the resume state without removing it. */
export function peekResumeState(finderId?: string | null): ResumeState | null {
  return read(finderId);
}

/** Drop any stored resume state for this finder. */
export function clearResumeState(finderId?: string | null): void {
  const key = storageKey(finderId);
  for (const storage of getStorages()) {
    try {
      storage.removeItem(key);
    } catch {
      /* ignore */
    }
  }
}

/**
 * Read the resume state and remove it, so it is only ever restored once.
 */
export function consumeResumeState(finderId?: string | null): ResumeState | null {
  const state = read(finderId);
  clearResumeState(finderId);
  return state;
}
