import { useCallback, useEffect, useMemo, useRef } from 'react';
import { useAppState } from '../contexts/AppStateContext';
import { useData } from '../contexts/DataContext';
import {
  buildInteractions,
  countRegularCardsFrom,
  effectiveCardIndex,
  firstReplaceableIndex,
  mergeUpcomingCards,
  refreshedUpcomingCards,
  regularCardIdsBefore,
} from '../utils/recommendations';

/**
 * Ask the backend again after every this many swipes (counting from the first),
 * so the order adapts early: a typical session is only a handful of swipes.
 */
const REFRESH_EVERY_SWIPES = 2;

/**
 * For Finders with the recommendation engine on: after the visitor's 1st, 3rd,
 * 5th… swipe, re-asks /queue for the upcoming cards (sending the swipes so far)
 * and swaps them in. The current card and the next `keepAhead` cards — the
 * visible stack — are never changed, so nothing on screen jumps.
 */
export function useAdaptiveRecommendations(keepAhead: number): void {
  const { swipeHistory, clickedCardIds, selectedCategories, filteredCards, currentCardIndex, replaceUpcomingCards } = useAppState();
  const { recommendationEnabled, fetchRecommendedCards, getAdsConfig, feedInfo } = useData();

  const interactions = useMemo(() => buildInteractions(swipeHistory, clickedCardIds), [swipeHistory, clickedCardIds]);
  const lastSwiped = swipeHistory[swipeHistory.length - 1]?.card.id;
  const lastSwipedCardId = lastSwiped !== undefined ? String(lastSwiped) : undefined;

  // Latest values for the async refresh, which may outlive several renders.
  const latest = {
    cards: filteredCards,
    index: currentCardIndex,
    interactions,
    selectedCategories,
    lastSwipedCardId,
    feedVersion: feedInfo.version,
  };
  const latestRef = useRef(latest);
  latestRef.current = latest;

  const inFlightRef = useRef(false);
  const pendingRef = useRef(false);

  const refresh = useCallback(async (): Promise<void> => {
    if (inFlightRef.current) {
      pendingRef.current = true;
      return;
    }
    inFlightRef.current = true;
    try {
      do {
        pendingRef.current = false;
        const {
          cards,
          index,
          interactions: sent,
          selectedCategories: categoryIds,
          lastSwipedCardId: swiped,
          feedVersion,
        } = latestRef.current;
        // The refresh runs right after a swipe, usually before the index has advanced.
        const from = firstReplaceableIndex(effectiveCardIndex(cards, index, swiped), keepAhead);
        const limit = countRegularCardsFrom(cards, from);
        if (limit <= 0) break;

        const fresh = await fetchRecommendedCards({
          interactions: sent,
          exclude: regularCardIdsBefore(cards, from),
          limit,
          categoryIds,
        });
        // The feed was loaded again meanwhile (filter change): these cards belong to the old one.
        if (latestRef.current.feedVersion !== feedVersion) continue;
        if (!fresh || fresh.length === 0) break;

        // The visitor may have swiped on meanwhile: split at the position as it is now.
        replaceUpcomingCards((current, currentIndex) => {
          const start = firstReplaceableIndex(
            effectiveCardIndex(current, currentIndex, latestRef.current.lastSwipedCardId),
            keepAhead
          );
          if (countRegularCardsFrom(current, start) <= 0) return current;
          return mergeUpcomingCards(current, start, refreshedUpcomingCards(current, start, fresh), getAdsConfig());
        });
      } while (pendingRef.current);
    } finally {
      inFlightRef.current = false;
    }
  }, [keepAhead, fetchRecommendedCards, replaceUpcomingCards, getAdsConfig]);

  const swipeCount = interactions.length;
  useEffect(() => {
    if (!recommendationEnabled || swipeCount === 0) return;
    if ((swipeCount - 1) % REFRESH_EVERY_SWIPES === 0) void refresh();
  }, [recommendationEnabled, swipeCount, refresh]);
}
