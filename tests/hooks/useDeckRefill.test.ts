import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { Card } from '../../src/types/card';
// vi.mock calls below are hoisted above imports, so the hook sees the fake contexts.
import { useDeckRefill, REFILL_PAGE_SIZE } from '../../src/hooks/useDeckRefill';

const card = (id: string): Card => ({ id, type: 'image', title: id, imageUrl: `https://x/${id}.jpg` });
const ids = (n: number, prefix = 'c') => Array.from({ length: n }, (_, i) => `${prefix}${i}`);

const appState = {
  swipeHistory: [] as Array<{ direction: 'left' | 'right' | 'up' | 'down'; card: Card; timestamp: number }>,
  filteredCards: [] as Card[],
  currentCardIndex: 0,
  replaceUpcomingCards: vi.fn(),
};
const data = {
  feedInfo: { version: 1, hasMore: true, totalCards: 60, categoryIds: [] as string[] },
  fetchMoreCards: vi.fn(),
  getAdsConfig: () => null,
};

vi.mock('../../src/contexts/AppStateContext', () => ({ useAppState: () => appState }));
vi.mock('../../src/contexts/DataContext', () => ({ useData: () => data }));

describe('useDeckRefill', () => {
  beforeEach(() => {
    appState.swipeHistory = [{ direction: 'left', card: card('c0'), timestamp: 1 }];
    appState.filteredCards = ids(20).map(card);
    appState.currentCardIndex = 0;
    appState.replaceUpcomingCards = vi.fn((build: (cards: Card[], index: number) => Card[]) => {
      appState.filteredCards = build(appState.filteredCards, appState.currentCardIndex);
    });
    data.feedInfo = { version: 1, hasMore: true, totalCards: 60, categoryIds: [] };
    data.fetchMoreCards = vi.fn().mockResolvedValue({ cards: ids(20, 'n').map(card), hasMore: true });
  });

  it('waits until only a few cards are left, then appends the next batch', async () => {
    const { rerender } = renderHook(() => useDeckRefill());
    await act(async () => {});
    expect(data.fetchMoreCards).not.toHaveBeenCalled();

    appState.currentCardIndex = 13; // 6 cards left after the current one
    rerender();
    await act(async () => {});
    expect(data.fetchMoreCards).not.toHaveBeenCalled();

    appState.currentCardIndex = 14; // 5 left
    appState.swipeHistory = [{ direction: 'right', card: card('c0'), timestamp: 1 }];
    rerender();
    await waitFor(() => expect(appState.filteredCards).toHaveLength(40));
    expect(data.fetchMoreCards).toHaveBeenCalledWith({
      exclude: ids(20),
      interactions: [{ cardId: 'c0', direction: 'right' }],
      page: 2,
      limit: REFILL_PAGE_SIZE,
    });
    expect(appState.filteredCards.slice(20).map((c) => c.id)).toEqual(ids(20, 'n'));
  });

  it('asks for the following page next time, and stops when there is no more', async () => {
    data.fetchMoreCards = vi
      .fn()
      .mockResolvedValueOnce({ cards: ids(20, 'n').map(card), hasMore: true })
      .mockResolvedValueOnce({ cards: ids(3, 'm').map(card), hasMore: false });
    appState.currentCardIndex = 15;
    const { rerender, result } = renderHook(() => useDeckRefill());
    await waitFor(() => expect(appState.filteredCards).toHaveLength(40));

    appState.currentCardIndex = 35;
    rerender();
    await waitFor(() => expect(appState.filteredCards).toHaveLength(43));
    expect(data.fetchMoreCards.mock.calls[1][0].page).toBe(3);

    appState.currentCardIndex = 40;
    rerender();
    await act(async () => {});
    expect(data.fetchMoreCards).toHaveBeenCalledTimes(2);
    expect(result.current.hasMore).toBe(false);
  });

  it('does nothing when the backend sent everything', async () => {
    data.feedInfo = { version: 1, hasMore: false, totalCards: 20, categoryIds: [] };
    appState.currentCardIndex = 19;
    renderHook(() => useDeckRefill());
    await act(async () => {});
    expect(data.fetchMoreCards).not.toHaveBeenCalled();
  });

  it('skips cards already in the feed', async () => {
    data.fetchMoreCards = vi.fn().mockResolvedValue({ cards: ['c19', 'n0', 'n1'].map(card), hasMore: false });
    appState.currentCardIndex = 18;
    renderHook(() => useDeckRefill());
    await waitFor(() => expect(appState.filteredCards).toHaveLength(22));
    expect(appState.filteredCards.slice(20).map((c) => c.id)).toEqual(['n0', 'n1']);
  });

  it('tries again on a later swipe after a failed request', async () => {
    data.fetchMoreCards = vi.fn().mockResolvedValueOnce(null).mockResolvedValue({ cards: ids(2, 'n').map(card), hasMore: false });
    appState.currentCardIndex = 16;
    const { rerender } = renderHook(() => useDeckRefill());
    await waitFor(() => expect(data.fetchMoreCards).toHaveBeenCalledTimes(1));
    appState.currentCardIndex = 17;
    rerender();
    await waitFor(() => expect(appState.filteredCards).toHaveLength(22));
  });

  it('drops a response that arrives after the feed was loaded again', async () => {
    let resolve: (v: { cards: Card[]; hasMore: boolean }) => void = () => {};
    data.fetchMoreCards = vi.fn(() => new Promise((r) => (resolve = r)));
    appState.currentCardIndex = 16;
    const { rerender } = renderHook(() => useDeckRefill());
    await waitFor(() => expect(data.fetchMoreCards).toHaveBeenCalledTimes(1));
    // A filter change reloads the feed.
    data.feedInfo = { version: 2, hasMore: false, totalCards: 5, categoryIds: ['x'] };
    appState.filteredCards = ids(5, 'f').map(card);
    appState.currentCardIndex = 0;
    rerender();
    await act(async () => resolve({ cards: ids(20, 'n').map(card), hasMore: true }));
    expect(appState.filteredCards.map((c) => c.id)).toEqual(ids(5, 'f'));
  });

  it('waits for a loaded feed and the first swipe', async () => {
    appState.filteredCards = [];
    appState.swipeHistory = [];
    const { rerender } = renderHook(() => useDeckRefill());
    await act(async () => {});
    appState.filteredCards = ids(20).map(card);
    rerender();
    await act(async () => {});
    expect(data.fetchMoreCards).not.toHaveBeenCalled();
  });
});
