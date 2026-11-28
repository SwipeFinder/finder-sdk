import { describe, expect, it } from 'vitest';
import { isAdCard, isArticleCard, isCardType, isImageCard, isVideoCard } from '../../src/guards/cardType.guard';
import { adCard, articleCard, imageCard, videoCard } from '../fixtures';

describe('card type guards', () => {
  const cards = { image: imageCard(), video: videoCard(), article: articleCard(), ad: adCard() };

  it.each([
    ['image', isImageCard],
    ['video', isVideoCard],
    ['article', isArticleCard],
    ['ad', isAdCard],
  ] as const)('%s guard matches only its own type', (type, guard) => {
    for (const [key, card] of Object.entries(cards)) {
      expect(guard(card)).toBe(key === type);
    }
  });

  it('isCardType accepts every known card type', () => {
    Object.values(cards).forEach((card) => expect(isCardType(card)).toBe(true));
  });

  it('isCardType rejects unknown types', () => {
    expect(isCardType({ type: 'audio' })).toBe(false);
    expect(isCardType({})).toBe(false);
  });
});
