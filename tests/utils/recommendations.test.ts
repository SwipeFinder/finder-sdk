import { describe, expect, it } from 'vitest';
import {
  buildInteractions,
  countRegularCardsFrom,
  firstReplaceableIndex,
  mergeUpcomingCards,
  refreshedUpcomingCards,
  regularCardIdsBefore,
} from '../../src/utils/recommendations';
import type { Card } from '../../src/types/card';
import type { AdsConfig } from '../../src/types/ad';

const card = (id: string): Card => ({ id, type: 'image', title: id, imageUrl: `https://x/${id}.jpg` });
const ad = (n: number): Card => ({ id: `ad_slot_${n}`, type: 'ad', campaignId: 'camp' });
const ids = (cards: Card[]) => cards.map((c) => c.id);
const ads: AdsConfig = { adsEnabled: true, adsInterval: 3, campaignIds: ['camp'] };

describe('recommendations utils', () => {
  it('builds interactions from regular swipes only', () => {
    expect(
      buildInteractions([
        { direction: 'right', card: card('a') },
        { direction: 'left', card: ad(0) },
        { direction: 'left', card: card('b') },
      ]),
    ).toEqual([
      { cardId: 'a', direction: 'right' },
      { cardId: 'b', direction: 'left' },
    ]);
  });

  it('marks the swiped cards the visitor opened', () => {
    const history = [
      { direction: 'left' as const, card: card('a') },
      { direction: 'right' as const, card: card('b') },
    ];
    expect(buildInteractions(history, new Set(['b', 'not-swiped']))).toEqual([
      { cardId: 'a', direction: 'left' },
      { cardId: 'b', direction: 'right', clicked: true },
    ]);
  });

  it('never makes the feed shorter when the visitor swiped on during a refresh', () => {
    const cards = ['a', 'b', 'c', 'd', 'e'].map(card);
    // 'c' is kept by now, so only two fresh cards are left for three places.
    expect(ids(refreshedUpcomingCards(cards, 2, [card('c'), card('x'), card('a')]))).toEqual(['c', 'x', 'd']);
    expect(ids(refreshedUpcomingCards(cards, 3, [card('c'), card('e')]))).toEqual(['e', 'd']);
  });

  it('keeps the current card and the visible stack', () => {
    expect(firstReplaceableIndex(2, 3)).toBe(6);
    expect(firstReplaceableIndex(0, -1)).toBe(1);
  });

  it('counts and lists regular cards around the split', () => {
    const cards = [card('a'), card('b'), ad(0), card('c'), card('d')];
    expect(countRegularCardsFrom(cards, 2)).toBe(2);
    expect(regularCardIdsBefore(cards, 4)).toEqual(['a', 'b', 'c']);
  });

  it('replaces the tail without ads when ads are off', () => {
    const cards = [card('a'), card('b'), card('c'), card('d')];
    const merged = mergeUpcomingCards(cards, 2, [card('x'), card('b'), card('y'), card('x'), { id: 'empty', type: 'image', title: '', imageUrl: '' }], null);
    expect(ids(merged)).toEqual(['a', 'b', 'x', 'y']);
  });

  it('continues the ad rhythm and slot numbering', () => {
    const cards = [card('a'), card('b'), ad(0), card('c'), card('d'), ad(1), card('e')];
    const merged = mergeUpcomingCards(cards, 4, [card('p'), card('q'), card('r')], ads);
    // positions 1-based: 3 and 6 are ads
    expect(ids(merged)).toEqual(['a', 'b', 'ad_slot_0', 'c', 'p', 'ad_slot_2', 'q', 'r']);
  });

  it('does not bring ads back once they were removed from the feed', () => {
    const cards = [card('a'), card('b'), card('c'), card('d')];
    expect(ids(mergeUpcomingCards(cards, 1, [card('x'), card('y')], ads))).toEqual(['a', 'x', 'y']);
  });
});
