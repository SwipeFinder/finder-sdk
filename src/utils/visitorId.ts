/**
 * Persistent, pseudonymous visitor ID for the recommendation engine: lets the
 * backend use a returning visitor's earlier swipes and keep them in the same
 * measurement group. A random UUID in the host page's localStorage (so it is
 * per site), never derived from personal data.
 *
 * Consent is not checked yet (product decision, December 2026). When it is,
 * gate `getVisitorId` on the consent state and fall back to the per-page ID.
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

/** The stored visitor ID, created on first use. Falls back to a per-page ID when storage is unavailable. */
export function getVisitorId(): string {
  try {
    const storage = typeof window !== 'undefined' ? window.localStorage : undefined;
    if (storage) {
      const stored = storage.getItem(STORAGE_KEY);
      if (stored && VALID_ID.test(stored)) return stored;
      const id = createId();
      storage.setItem(STORAGE_KEY, id);
      return id;
    }
  } catch {
    // Blocked storage (privacy mode, sandboxed iframe): use the per-page ID.
  }
  memoryId ??= createId();
  return memoryId;
}
