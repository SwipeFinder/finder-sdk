import type { AdCard, ArticleCard, ImageCard, VideoCard } from '../src/types/card';

export const imageCard = (overrides: Partial<ImageCard> = {}): ImageCard => ({
  id: 'img-1',
  type: 'image',
  title: 'Image card',
  imageUrl: 'https://cdn.example.com/image.jpg',
  ...overrides,
});

export const videoCard = (overrides: Partial<VideoCard> = {}): VideoCard => ({
  id: 'vid-1',
  type: 'video',
  title: 'Video card',
  videoUrl: 'https://video.example.com/master.m3u8',
  ...overrides,
});

export const articleCard = (overrides: Partial<ArticleCard> = {}): ArticleCard => ({
  id: 'art-1',
  type: 'article',
  title: 'Article card',
  imageUrl: 'https://cdn.example.com/article.jpg',
  url: 'https://news.example.com/article',
  ...overrides,
});

export const adCard = (overrides: Partial<AdCard> = {}): AdCard => ({
  id: 'ad-1',
  type: 'ad',
  campaignId: 'campaign-1',
  ...overrides,
});

/** Minimal Response-like object for mocking `fetch`. */
export const jsonResponse = (body: unknown, status = 200): Response =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
