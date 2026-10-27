/**
 * Start-quality selection for HLS streams.
 *
 * Bunny Stream master playlists list a 480p HEVC variant first, and native HLS
 * (iPhone Safari) always starts playback on the first listed variant — visibly
 * soft until ABR ramps up to 720p. hls.js similarly starts low by default.
 * Both players are steered here to start directly on the 720p rendition.
 */

/** Desired start rendition: the smaller dimension of RESOLUTION (720 = 720p, portrait or landscape) */
export const TARGET_START_QUALITY = 720;

interface PlaylistVariant {
  infLine: number;
  uriLine: number;
  /** Smaller dimension of RESOLUTION (0 when missing) */
  quality: number;
  bandwidth: number;
  isHevc: boolean;
}

const SUPPORTS_HEVC = (() => {
  if (typeof document === 'undefined') return false;
  try {
    return document.createElement('video').canPlayType('video/mp4; codecs="hvc1.1.6.L120.90"') !== '';
  } catch {
    return false;
  }
})();

function selectVariant(variants: PlaylistVariant[]): PlaylistVariant {
  const playable = variants.filter(v => !v.isHevc || SUPPORTS_HEVC);
  const pool = playable.length > 0 ? playable : variants;
  const atOrBelow = pool.filter(v => v.quality > 0 && v.quality <= TARGET_START_QUALITY);
  if (atOrBelow.length > 0) {
    // Best resolution within the target; same resolution → the more efficient
    // encode (lower bandwidth, i.e. HEVC) to keep the start download small.
    return atOrBelow.reduce((a, b) =>
      b.quality > a.quality || (b.quality === a.quality && b.bandwidth < a.bandwidth) ? b : a);
  }
  // Everything is above the target — take the smallest rendition.
  return pool.reduce((a, b) => (b.quality < a.quality ? b : a));
}

/**
 * Builds a master playlist with the preferred start rendition listed first
 * (Safari native HLS starts on the first variant; ABR still works afterwards).
 * All URIs are rewritten to absolute so the text can be served from a blob: URL.
 * Returns null when the original playlist is already fine or can't be improved.
 */
export function reorderMasterPlaylist(text: string, masterUrl: string): string | null {
  if (!text.includes('#EXT-X-STREAM-INF:')) return null;
  const abs = (u: string): string => new URL(u, masterUrl).href;
  const lines = text.split(/\r?\n/).map(line => {
    const trimmed = line.trim();
    if (trimmed === '') return line;
    if (trimmed.startsWith('#')) return trimmed.replace(/URI="([^"]*)"/g, (_m, u) => `URI="${abs(u)}"`);
    return abs(trimmed);
  });

  const variants: PlaylistVariant[] = [];
  for (let i = 0; i < lines.length; i++) {
    if (!lines[i].startsWith('#EXT-X-STREAM-INF:')) continue;
    let j = i + 1;
    while (j < lines.length && (lines[j].trim() === '' || lines[j].startsWith('#'))) j++;
    if (j >= lines.length) continue;
    const resolution = lines[i].match(/RESOLUTION=(\d+)x(\d+)/);
    const bandwidth = lines[i].match(/BANDWIDTH=(\d+)/);
    const codecs = lines[i].match(/CODECS="([^"]*)"/);
    variants.push({
      infLine: i,
      uriLine: j,
      quality: resolution ? Math.min(Number(resolution[1]), Number(resolution[2])) : 0,
      bandwidth: bandwidth ? Number(bandwidth[1]) : 0,
      isHevc: /\b(hvc1|hev1)/.test(codecs?.[1] ?? ''),
    });
  }
  if (variants.length === 0) return null;

  const pick = selectVariant(variants);
  if (pick === variants[0]) return null;

  const out: string[] = [];
  for (let i = 0; i < lines.length; i++) {
    if (i === pick.infLine || i === pick.uriLine) continue;
    if (i === variants[0].infLine) out.push(lines[pick.infLine], lines[pick.uriLine]);
    out.push(lines[i]);
  }
  return out.join('\n');
}

// Cache per master URL: the playlist is fetched once per video, not per card mount.
const playlistCache = new Map<string, Promise<string | null>>();

/**
 * Fetches the master playlist and returns a reordered version (see above),
 * or null when the original URL should be used as-is.
 */
export function getReorderedMasterPlaylist(masterUrl: string): Promise<string | null> {
  let cached = playlistCache.get(masterUrl);
  if (!cached) {
    cached = (async () => {
      const response = await fetch(masterUrl);
      if (!response.ok) return null;
      return reorderMasterPlaylist(await response.text(), masterUrl);
    })().catch(() => null);
    playlistCache.set(masterUrl, cached);
  }
  return cached;
}

/**
 * Picks the hls.js start level closest to the target quality.
 * hls.js already filters out unsupported codecs from `levels`.
 * Returns -1 when no level qualifies (leave the choice to hls.js).
 */
export function pickStartLevel(levels: Array<{ width: number; height: number; bitrate: number }>): number {
  let best = -1;
  for (let i = 0; i < levels.length; i++) {
    const quality = Math.min(levels[i].width, levels[i].height);
    if (quality === 0 || quality > TARGET_START_QUALITY) continue;
    if (best === -1) {
      best = i;
      continue;
    }
    const bestQuality = Math.min(levels[best].width, levels[best].height);
    if (quality > bestQuality || (quality === bestQuality && levels[i].bitrate < levels[best].bitrate)) {
      best = i;
    }
  }
  return best;
}
