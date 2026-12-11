/**
 * Counts how many cards and ads a Finder showed, so the Finder's organization can be
 * charged credits for them. This is separate from the interaction events sent by
 * `MonitorService` (analytics), which are only sent with the visitor's consent.
 *
 * What is sent is an anonymous tally, nothing else: `{ v, c, a }` — the number of cards
 * and ads shown since the previous report. No session or visitor id, no card ids, no
 * timestamps; nothing is read from or written to the device (no cookies, no storage),
 * and the request is sent without credentials. Counts are reported in batches: shortly
 * after the first view, then periodically while the Finder is used, and when the page is
 * hidden or closed.
 */

/** First report after the first view, so even a short visit is counted. */
const FIRST_FLUSH_DELAY_MS = 5_000;
/** Later reports while the Finder is in use. */
const FLUSH_INTERVAL_MS = 30_000;

export interface UsageMeterOptions {
  firstFlushDelayMs?: number;
  flushIntervalMs?: number;
}

export class UsageMeter {
  private cardViews = 0;
  private adViews = 0;
  private timer: ReturnType<typeof setTimeout> | null = null;
  private flushedOnce = false;
  private started = false;
  private readonly firstFlushDelayMs: number;
  private readonly flushIntervalMs: number;

  constructor(private readonly endpoint: string, options: UsageMeterOptions = {}) {
    this.firstFlushDelayMs = options.firstFlushDelayMs ?? FIRST_FLUSH_DELAY_MS;
    this.flushIntervalMs = options.flushIntervalMs ?? FLUSH_INTERVAL_MS;
  }

  /** The usage endpoint of a Finder on the Swipefinder backend. */
  static endpointFor(backendUrl: string, finderId: string): string {
    return `${backendUrl.replace(/\/+$/, '')}/api/finders/${encodeURIComponent(finderId)}/usage`;
  }

  /** Starts reporting when the page is hidden or closed. Counting works without it. */
  start(): void {
    if (this.started || typeof window === 'undefined') return;
    this.started = true;
    document.addEventListener('visibilitychange', this.handleVisibilityChange);
    window.addEventListener('pagehide', this.handlePageHide);
  }

  /** Reports what's left and stops (e.g. when the Finder is unmounted). */
  stop(): void {
    if (this.started && typeof window !== 'undefined') {
      document.removeEventListener('visibilitychange', this.handleVisibilityChange);
      window.removeEventListener('pagehide', this.handlePageHide);
    }
    this.started = false;
    this.clearTimer();
    this.flush(true);
  }

  countCardView(): void {
    this.cardViews += 1;
    this.schedule();
  }

  countAdView(): void {
    this.adViews += 1;
    this.schedule();
  }

  /** Sends the views counted since the last report, if any. `unloading` uses `sendBeacon` when available. */
  flush(unloading = false): void {
    this.clearTimer();
    if (this.cardViews === 0 && this.adViews === 0) return;

    const body = JSON.stringify({ v: 1, c: this.cardViews, a: this.adViews });
    this.cardViews = 0;
    this.adViews = 0;
    this.flushedOnce = true;
    this.send(body, unloading);
  }

  private send(body: string, unloading: boolean): void {
    try {
      // text/plain keeps it a CORS "simple request": no preflight round trip.
      if (unloading && typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
        if (navigator.sendBeacon(this.endpoint, new Blob([body], { type: 'text/plain' }))) return;
      }
      if (typeof fetch !== 'function') return;
      fetch(this.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' },
        body,
        keepalive: true,
        credentials: 'omit',
      }).catch(() => {
        // Usage that can't be reported isn't charged; nothing to do for the visitor.
      });
    } catch {
      // Same as above.
    }
  }

  private schedule(): void {
    if (this.timer !== null) return;
    this.timer = setTimeout(() => {
      this.timer = null;
      this.flush();
    }, this.flushedOnce ? this.flushIntervalMs : this.firstFlushDelayMs);
  }

  private clearTimer(): void {
    if (this.timer !== null) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  }

  private handleVisibilityChange = (): void => {
    if (document.visibilityState === 'hidden') this.flush(true);
  };

  private handlePageHide = (): void => {
    this.flush(true);
  };
}
