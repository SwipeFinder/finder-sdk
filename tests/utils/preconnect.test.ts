import { describe, expect, it } from 'vitest';
import { preconnect, preconnectVideoOrigins } from '../../src/utils/preconnect';
import { imageCard, videoCard } from '../fixtures';

const preconnectLinks = () =>
  Array.from(document.head.querySelectorAll<HTMLLinkElement>('link[rel="preconnect"]'));

describe('preconnect', () => {
  it('adds an anonymous preconnect link for a new origin', () => {
    preconnect('https://media-a.example.com/video/master.m3u8');
    const [link] = preconnectLinks();
    expect(link.href).toBe('https://media-a.example.com/');
    expect(link.crossOrigin).toBe('anonymous');
  });

  it('only preconnects to each origin once', () => {
    preconnect('https://media-b.example.com/1.m3u8');
    preconnect('https://media-b.example.com/2.m3u8');
    expect(preconnectLinks()).toHaveLength(1);
  });

  it('ignores the page origin, empty and invalid URLs', () => {
    preconnect(`${window.location.origin}/local.m3u8`);
    preconnect('/relative/path.m3u8');
    preconnect(undefined);
    preconnect('http://[invalid');
    expect(preconnectLinks()).toHaveLength(0);
  });

  it('preconnectVideoOrigins only handles video cards', () => {
    preconnectVideoOrigins([
      imageCard({ imageUrl: 'https://images.example.com/a.jpg' }),
      videoCard({ videoUrl: 'https://media-c.example.com/a.m3u8' }),
    ]);
    expect(preconnectLinks().map((l) => l.href)).toEqual(['https://media-c.example.com/']);
  });
});
