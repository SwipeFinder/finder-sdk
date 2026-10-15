import { Card } from '../types/card';

const connectedOrigins = new Set<string>();

/**
 * Open the connection (DNS + TCP + TLS) to a media origin before the first request to it,
 * so the first video playlist / poster doesn't pay the handshake cost.
 */
export function preconnect(url: string | undefined): void {
  if (!url || typeof document === 'undefined') return;

  let origin: string;
  try {
    origin = new URL(url, window.location.href).origin;
  } catch {
    return;
  }
  if (origin === window.location.origin || connectedOrigins.has(origin)) return;
  connectedOrigins.add(origin);

  const link = document.createElement('link');
  link.rel = 'preconnect';
  link.href = origin;
  // hls.js fetches playlists and segments with CORS, so the connection must be anonymous
  link.crossOrigin = 'anonymous';
  document.head.appendChild(link);
}

/** Preconnect to the video CDN used by the given cards */
export function preconnectVideoOrigins(cards: Card[]): void {
  for (const card of cards) {
    if (card.type === 'video') {
      preconnect(card.videoUrl);
    }
  }
}
