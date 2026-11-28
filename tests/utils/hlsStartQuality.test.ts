import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  TARGET_START_QUALITY,
  getReorderedMasterPlaylist,
  pickStartLevel,
  reorderMasterPlaylist,
} from '../../src/utils/hlsStartQuality';

const MASTER_URL = 'https://cdn.example.com/v/abc/playlist.m3u8';

const variant = (bandwidth: number, width: number, height: number, codecs: string, uri: string) =>
  `#EXT-X-STREAM-INF:BANDWIDTH=${bandwidth},RESOLUTION=${width}x${height},CODECS="${codecs}"\n${uri}`;

const playlist = (...variants: string[]) => ['#EXTM3U', ...variants].join('\n');

const HEVC_480 = variant(800000, 480, 854, 'hvc1.1.6.L120.90,mp4a.40.2', '480p_hevc/video.m3u8');
const AVC_480 = variant(1000000, 480, 854, 'avc1.64001f,mp4a.40.2', '480p/video.m3u8');
const AVC_720 = variant(2500000, 720, 1280, 'avc1.64001f,mp4a.40.2', '720p/video.m3u8');
const AVC_1080 = variant(5000000, 1080, 1920, 'avc1.640028,mp4a.40.2', '1080p/video.m3u8');

describe('reorderMasterPlaylist', () => {
  it('moves the 720p rendition to the top and makes URIs absolute', () => {
    const result = reorderMasterPlaylist(playlist(HEVC_480, AVC_480, AVC_720, AVC_1080), MASTER_URL);

    expect(result?.split('\n')).toEqual([
      '#EXTM3U',
      '#EXT-X-STREAM-INF:BANDWIDTH=2500000,RESOLUTION=720x1280,CODECS="avc1.64001f,mp4a.40.2"',
      'https://cdn.example.com/v/abc/720p/video.m3u8',
      '#EXT-X-STREAM-INF:BANDWIDTH=800000,RESOLUTION=480x854,CODECS="hvc1.1.6.L120.90,mp4a.40.2"',
      'https://cdn.example.com/v/abc/480p_hevc/video.m3u8',
      '#EXT-X-STREAM-INF:BANDWIDTH=1000000,RESOLUTION=480x854,CODECS="avc1.64001f,mp4a.40.2"',
      'https://cdn.example.com/v/abc/480p/video.m3u8',
      '#EXT-X-STREAM-INF:BANDWIDTH=5000000,RESOLUTION=1080x1920,CODECS="avc1.640028,mp4a.40.2"',
      'https://cdn.example.com/v/abc/1080p/video.m3u8',
    ]);
  });

  it('rewrites URI attributes in tags', () => {
    const text = playlist('#EXT-X-MEDIA:TYPE=AUDIO,GROUP-ID="aud",URI="audio/en.m3u8"', AVC_480, AVC_720);
    const result = reorderMasterPlaylist(text, MASTER_URL)!;
    expect(result).toContain('URI="https://cdn.example.com/v/abc/audio/en.m3u8"');
  });

  it('skips HEVC variants when the browser cannot play HEVC', () => {
    const hevc720 = variant(1500000, 720, 1280, 'hvc1.1.6.L120.90', '720p_hevc/video.m3u8');
    const result = reorderMasterPlaylist(playlist(AVC_480, hevc720, AVC_720), MASTER_URL)!;
    expect(result.split('\n')[2]).toBe('https://cdn.example.com/v/abc/720p/video.m3u8');
  });

  it('picks the smallest rendition when all are above the target', () => {
    const avc1440 = variant(9000000, 1440, 2560, 'avc1.640032', '1440p/video.m3u8');
    const result = reorderMasterPlaylist(playlist(avc1440, AVC_1080), MASTER_URL)!;
    expect(result.split('\n')[2]).toBe('https://cdn.example.com/v/abc/1080p/video.m3u8');
  });

  it('returns null when the first variant is already the best choice', () => {
    expect(reorderMasterPlaylist(playlist(AVC_720, AVC_480, AVC_1080), MASTER_URL)).toBeNull();
  });

  it('returns null for media playlists and playlists without variant URIs', () => {
    expect(reorderMasterPlaylist('#EXTM3U\n#EXTINF:4.0,\nseg0.ts', MASTER_URL)).toBeNull();
    expect(reorderMasterPlaylist('#EXTM3U\n#EXT-X-STREAM-INF:BANDWIDTH=1', MASTER_URL)).toBeNull();
  });

  it('handles CRLF line endings', () => {
    const text = playlist(AVC_480, AVC_720).replace(/\n/g, '\r\n');
    expect(reorderMasterPlaylist(text, MASTER_URL)?.split('\n')[2]).toBe(
      'https://cdn.example.com/v/abc/720p/video.m3u8',
    );
  });
});

describe('getReorderedMasterPlaylist', () => {
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
  });

  it('fetches once per URL and returns the reordered playlist', async () => {
    fetchMock.mockResolvedValue(new Response(playlist(AVC_480, AVC_720)));
    const url = 'https://cdn.example.com/cached/playlist.m3u8';

    const [a, b] = await Promise.all([getReorderedMasterPlaylist(url), getReorderedMasterPlaylist(url)]);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(a).toBe(b);
    expect(a).toContain('https://cdn.example.com/cached/720p/video.m3u8');
  });

  it('returns null on HTTP or network errors', async () => {
    fetchMock.mockResolvedValueOnce(new Response('', { status: 404 }));
    await expect(getReorderedMasterPlaylist('https://cdn.example.com/404.m3u8')).resolves.toBeNull();

    fetchMock.mockRejectedValueOnce(new Error('offline'));
    await expect(getReorderedMasterPlaylist('https://cdn.example.com/offline.m3u8')).resolves.toBeNull();
  });
});

describe('pickStartLevel', () => {
  it('picks the highest level within the target', () => {
    const levels = [
      { width: 854, height: 480, bitrate: 1_000_000 },
      { width: 1280, height: 720, bitrate: 2_500_000 },
      { width: 1920, height: 1080, bitrate: 5_000_000 },
    ];
    expect(pickStartLevel(levels)).toBe(1);
  });

  it('prefers the lower bitrate on equal quality', () => {
    const levels = [
      { width: 720, height: 1280, bitrate: 3_000_000 },
      { width: 720, height: 1280, bitrate: 2_000_000 },
    ];
    expect(pickStartLevel(levels)).toBe(1);
  });

  it('returns -1 when no level qualifies', () => {
    expect(pickStartLevel([])).toBe(-1);
    expect(pickStartLevel([{ width: 1920, height: 1080, bitrate: 1 }])).toBe(-1);
    expect(pickStartLevel([{ width: 0, height: 0, bitrate: 1 }])).toBe(-1);
  });

  it('targets 720p', () => {
    expect(TARGET_START_QUALITY).toBe(720);
  });
});
