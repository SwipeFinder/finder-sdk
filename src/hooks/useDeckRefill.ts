import { useEffect, useMemo, useRef } from 'react';
import { useAppState } from '../contexts/AppStateContext';
import { useData } from '../contexts/DataContext';
import { buildInteractions, countRegularCardsFrom, mergeUpcomingCards, regularCardIdsBefore } from '../utils/recommendations';

/** Fetch more cards once this few regular cards are left after the current one. */
export const REFILL_WHEN_LEFT = 5;
/** Cards asked for per refill (the backend's default page size). */
export const REFILL_PAGE_SIZE = 20;

/**
 * Keeps the feed going past the first batch of cards: when the visitor gets close
 * to the end, fetches the next cards and appends them (ads placed as in the rest of
 * the feed). With the recommendation engine on they are ranked for the visitor, using
 * the swipes so far; otherwise they are the next page in the owner's order. Stops
 * when the backend has no more. Returns whether more cards can still come.
 */
export function useDeckRefill(): { hasMore: boolean } {
  const { filteredCards, currentCardIndex, swipeHistory, clickedCardIds, replaceUpcomingCards } = useAppState();
  const { feedInfo, fetchMoreCards, getAdsConfig } = useData();

  // Paging of the feed as loaded; starts over whenever the feed is loaded again (e.g. a filter change).
  const stateRef = useRef({ version: -1, nextPage: 2, hasMore: false, inFlight: false });
  if (stateRef.current.version !== feedInfo.version) {
    stateRef.current = { version: feedInfo.version, nextPage: 2, hasMore: feedInfo.hasMore, inFlight: false };
  }

  const latestRef = useRef({ cards: filteredCards, swipeHistory, clickedCardIds });
  latestRef.current = { cards: filteredCards, swipeHistory, clickedCardIds };

  const left = useMemo(
    () => countRegularCardsFrom(filteredCards, currentCardIndex + 1),
    [filteredCards, currentCardIndex],
  );

  useEffect(() => {
    const state = stateRef.current;
    // Only once the visitor is swiping a loaded feed: right after a load the cards may
    // not have reached the feed yet, which would look like an empty deck.
    if (filteredCards.length === 0 || swipeHistory.length === 0) return;
    if (!state.hasMore || state.inFlight || left > REFILL_WHEN_LEFT) return;
    state.inFlight = true;
    const { cards, swipeHistory: history, clickedCardIds: clicked } = latestRef.current;
    void fetchMoreCards({
      // Every card already in the feed, shown or queued.
      exclude: regularCardIdsBefore(cards, cards.length),
      interactions: buildInteractions(history, clicked),
      page: state.nextPage,
      limit: REFILL_PAGE_SIZE,
    }).then((result) => {
      if (stateRef.current !== state) return; // the feed was loaded again meanwhile
      state.inFlight = false;
      if (!result) return; // failed or not available now: try again on the next swipe
      state.nextPage += 1;
      state.hasMore = result.hasMore && result.cards.length > 0;
      if (result.cards.length === 0) return;
      replaceUpcomingCards((current) => mergeUpcomingCards(current, current.length, result.cards, getAdsConfig()));
    });
  }, [left, filteredCards.length, swipeHistory.length, feedInfo.version, fetchMoreCards, replaceUpcomingCards, getAdsConfig]);

  return { hasMore: stateRef.current.hasMore };
}
