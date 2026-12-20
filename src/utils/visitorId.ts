/**
 * Pseudonymous visitor ID for the recommendation engine: lets the backend use
 * a returning visitor's earlier swipes and keep them in the same measurement
 * group. A random UUID, never derived from personal data.
 *
 * Nothing is written for Finders without the engine: `getVisitorId` returns the
 * stored ID or a per-page one kept in memory, and `persistVisitorId` stores it
 * in the host page's localStorage (per site) only once the backend says the
 * engine is on for the Finder.
 *
 * Consent is not checked yet (product decision, December 2026). When it is,
 * gate `persistVisitorId` on the consent state.
 */

const STORAGE_KEY = 'swipefinder_visitor_id';
const VALID_ID = /^[A-Za-z0-9_-]{8,64}$/;

let memoryId: string | null = null;

export function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  // Old browsers: good enough for a pseudonymous bucket key.
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
}

function storage(): Storage | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    // Blocked storage (privacy mode, sandboxed iframe).
    return null;
  }
}

function readStored(): string | null {
  try {
    const stored = storage()?.getItem(STORAGE_KEY);
    return stored && VALID_ID.test(stored) ? stored : null;
  } catch {
    return null;
  }
}

/** The stored visitor ID, or else a per-page ID (same for the whole page load). Never writes. */
export function getVisitorId(): string {
  const stored = readStored();
  if (stored) return stored;
  memoryId ??= createId();
  return memoryId;
}

/**
 * Keeps the ID for later visits. Call only when the recommendation engine is
 * on for the Finder. No-op when an ID is already stored or storage is blocked.
 */
export function persistVisitorId(id: string): void {
  if (!VALID_ID.test(id) || readStored()) return;
  try {
    storage()?.setItem(STORAGE_KEY, id);
  } catch {
    // Storage full or blocked: the ID stays per page.
  }
}
