import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { Card } from '../../src/types/card';
// vi.mock calls below are hoisted above imports, so the hook sees the fake contexts.
import { useAdaptiveRecommendations } from '../../src/hooks/useAdaptiveRecommendations';

const card = (id: string): Card => ({ id, type: 'image', title: id, imageUrl: `https://x/${id}.jpg` });

// Mutable fake context state, read by the mocked hooks on every render.
const appState = {
  swipeHistory: [] as Array<{ direction: 'left' | 'right' | 'up' | 'down'; card: Card; timestamp: number }>,
  selectedCategories: [] as string[],
  filteredCards: [] as Card[],
  currentCardIndex: 0,
  replaceUpcomingCards: vi.fn(),
};
const data = {
  recommendationEnabled: true,
  feedInfo: { version: 1 },
  fetchRecommendedCards: vi.fn(),
  getAdsConfig: () => null,
};

vi.mock('../../src/contexts/AppStateContext', () => ({ useAppState: () => appState }));
vi.mock('../../src/contexts/DataContext', () => ({ useData: () => data }));


const swipe = (id: string, direction: 'left' | 'right' = 'right') => {
  appState.swipeHistory = [...appState.swipeHistory, { direction, card: card(id), timestamp: Date.now() }];
  appState.currentCardIndex += 1;
};

describe('useAdaptiveRecommendations', () => {
  beforeEach(() => {
    appState.swipeHistory = [];
    appState.selectedCategories = [];
    appState.filteredCards = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'].map(card);
    appState.currentCardIndex = 0;
    appState.replaceUpcomingCards = vi.fn((build: (cards: Card[], index: number) => Card[]) => {
      appState.filteredCards = build(appState.filteredCards, appState.currentCardIndex);
    });
    data.recommendationEnabled = true;
    data.feedInfo = { version: 1 };
    data.fetchRecommendedCards = vi.fn().mockResolvedValue(['x', 'y', 'z', 'w'].map(card));
  });

  it('asks after the 1st and 3rd swipe, not the 2nd, keeping the visible stack', async () => {
    const { rerender } = renderHook(() => useAdaptiveRecommendations(2));
    expect(data.fetchRecommendedCards).not.toHaveBeenCalled();

    swipe('a');
    rerender();
    await waitFor(() => expect(appState.replaceUpcomingCards).toHaveBeenCalledTimes(1));
    // index 1 is current, 2-3 are the visible stack: cards from index 4 on are replaced.
    expect(data.fetchRecommendedCards).toHaveBeenCalledWith({
      interactions: [{ cardId: 'a', direction: 'right' }],
      exclude: ['a', 'b', 'c', 'd'],
      limit: 4,
      categoryIds: [],
    });
    expect(appState.filteredCards.map((c) => c.id)).toEqual(['a', 'b', 'c', 'd', 'x', 'y', 'z', 'w']);

    swipe('b', 'left');
    rerender();
    await act(async () => {});
    expect(data.fetchRecommendedCards).toHaveBeenCalledTimes(1);

    swipe('c');
    rerender();
    await waitFor(() => expect(data.fetchRecommendedCards).toHaveBeenCalledTimes(2));
    expect(data.fetchRecommendedCards.mock.calls[1][0].interactions).toHaveLength(3);
  });

  it('does nothing when the engine is off', async () => {
    data.recommendationEnabled = false;
    const { rerender } = renderHook(() => useAdaptiveRecommendations(2));
    swipe('a');
    rerender();
    await act(async () => {});
    expect(data.fetchRecommendedCards).not.toHaveBeenCalled();
  });

  it('keeps the cards when the request returns nothing', async () => {
    data.fetchRecommendedCards = vi.fn().mockResolvedValue(null);
    const { rerender } = renderHook(() => useAdaptiveRecommendations(2));
    swipe('a');
    rerender();
    await waitFor(() => expect(data.fetchRecommendedCards).toHaveBeenCalled());
    expect(appState.replaceUpcomingCards).not.toHaveBeenCalled();
  });

  it('runs one follow-up when swipes arrive during a request', async () => {
    let resolveFirst: (cards: Card[]) => void = () => {};
    data.fetchRecommendedCards = vi
      .fn()
      .mockImplementationOnce(() => new Promise<Card[]>((resolve) => (resolveFirst = resolve)))
      .mockResolvedValue(['q'].map(card));
    const { rerender } = renderHook(() => useAdaptiveRecommendations(1));
    swipe('a');
    rerender();
    swipe('b');
    rerender();
    swipe('c');
    rerender();
    await act(async () => resolveFirst(['x', 'y', 'z'].map(card)));
    await waitFor(() => expect(data.fetchRecommendedCards).toHaveBeenCalledTimes(2));
    // The follow-up uses the latest swipes.
    expect(data.fetchRecommendedCards.mock.calls[1][0].interactions).toHaveLength(3);
  });

  it('counts the card being swiped away before the index advances', async () => {
    let resolve: (cards: Card[]) => void = () => {};
    data.fetchRecommendedCards = vi.fn(() => new Promise<Card[]>((r) => (resolve = r)));
    const { rerender } = renderHook(() => useAdaptiveRecommendations(2));
    // The swipe is recorded at once; the index moves when the fly-out animation ends.
    appState.swipeHistory = [{ direction: 'right', card: card('a'), timestamp: Date.now() }];
    rerender();
    await waitFor(() => expect(data.fetchRecommendedCards).toHaveBeenCalledTimes(1));
    // Same split as once the index is 1: b is current, c-d the visible stack.
    expect(data.fetchRecommendedCards.mock.calls[0][0]).toMatchObject({ exclude: ['a', 'b', 'c', 'd'], limit: 4 });

    // The response may land before or after the animation; both splits must agree.
    await act(async () => resolve(['x', 'y', 'z', 'w'].map(card)));
    expect(appState.filteredCards.map((c) => c.id)).toEqual(['a', 'b', 'c', 'd', 'x', 'y', 'z', 'w']);
  });

  it('drops a response that arrives after the feed was loaded again', async () => {
    let resolve: (cards: Card[]) => void = () => {};
    data.fetchRecommendedCards = vi.fn(() => new Promise<Card[]>((r) => (resolve = r)));
    const { rerender } = renderHook(() => useAdaptiveRecommendations(1));
    swipe('a');
    rerender();
    await waitFor(() => expect(data.fetchRecommendedCards).toHaveBeenCalledTimes(1));
    // A filter change reloads the feed.
    data.feedInfo = { version: 2 };
    appState.filteredCards = ['f', 'g', 'h', 'i'].map(card);
    appState.currentCardIndex = 0;
    rerender();
    await act(async () => resolve(['x', 'y', 'z'].map(card)));
    expect(appState.filteredCards.map((c) => c.id)).toEqual(['f', 'g', 'h', 'i']);
  });

  it('keeps cards appended by a refill while the request was running', async () => {
    let resolve: (cards: Card[]) => void = () => {};
    data.fetchRecommendedCards = vi.fn(() => new Promise<Card[]>((r) => (resolve = r)));
    const { rerender } = renderHook(() => useAdaptiveRecommendations(2));
    swipe('a');
    rerender();
    await waitFor(() => expect(data.fetchRecommendedCards).toHaveBeenCalledTimes(1));
    appState.filteredCards = [...appState.filteredCards, card('n0'), card('n1')];
    rerender();
    await act(async () => resolve(['h', 'g', 'f', 'e'].map(card)));
    expect(appState.filteredCards.map((c) => c.id)).toEqual(['a', 'b', 'c', 'd', 'h', 'g', 'f', 'e', 'n0', 'n1']);
  });

  it('splits at the same place when the response lands after the animation', async () => {
    let resolve: (cards: Card[]) => void = () => {};
    data.fetchRecommendedCards = vi.fn(() => new Promise<Card[]>((r) => (resolve = r)));
    const { rerender } = renderHook(() => useAdaptiveRecommendations(2));
    appState.swipeHistory = [{ direction: 'right', card: card('a'), timestamp: Date.now() }];
    rerender();
    await waitFor(() => expect(data.fetchRecommendedCards).toHaveBeenCalledTimes(1));
    appState.currentCardIndex = 1; // animation finished
    rerender();
    await act(async () => resolve(['x', 'y', 'z', 'w'].map(card)));
    expect(appState.filteredCards.map((c) => c.id)).toEqual(['a', 'b', 'c', 'd', 'x', 'y', 'z', 'w']);
  });
});
