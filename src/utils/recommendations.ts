import { Card, AdCard } from '../types/card';
import { AdsConfig } from '../types/ad';
import { isAdCard } from '../guards/cardType.guard';

/**
 * Helpers for Finders with the recommendation engine on: the backend orders
 * cards per visitor, and the SDK re-asks for the upcoming cards as the
 * visitor swipes, sending back what they did so far.
 */

export type SwipeDirection = 'left' | 'right' | 'up' | 'down';

/** One of the visitor's swipes, as sent to the /queue endpoint. */
export interface RecommendationInteraction {
  cardId: string;
  direction: SwipeDirection;
  /** The visitor also opened the card (detail view or its URL): a stronger sign of interest than the swipe. */
  clicked?: true;
}

/** Backend placeholder returned when no cards are left; never shown mid-session. */
const EMPTY_CARD_ID = 'empty';

/** The visitor's swipes on regular (non-ad) cards, oldest first, marking the cards they opened. */
export function buildInteractions(
  history: Array<{ direction: SwipeDirection; card: Card }>,
  clickedCardIds?: ReadonlySet<string>,
): RecommendationInteraction[] {
  return history
    .filter((entry) => !isAdCard(entry.card) && !!entry.card.id && entry.card.id !== EMPTY_CARD_ID)
    .map((entry) => {
      const cardId = String(entry.card.id);
      return { cardId, direction: entry.direction, ...(clickedCardIds?.has(cardId) ? { clicked: true as const } : {}) };
    });
}

/** Index of the first card that may be replaced: the current card and the visible stack stay put. */
export function firstReplaceableIndex(currentCardIndex: number, keepAhead: number): number {
  return Math.max(0, currentCardIndex + 1 + Math.max(0, keepAhead));
}

/**
 * The index the visitor is really on. A swipe is recorded in the history at
 * once, but the current index only advances when the fly-out animation ends:
 * in between, the card at `currentCardIndex` is the one just swiped, so the
 * visitor is effectively on the next card.
 */
export function effectiveCardIndex(cards: Card[], currentCardIndex: number, lastSwipedCardId: string | undefined): number {
  const current = cards[currentCardIndex];
  return lastSwipedCardId && current?.id && String(current.id) === lastSwipedCardId ? currentCardIndex + 1 : currentCardIndex;
}

/** Regular cards from `fromIndex` on: how many fresh cards to ask the backend for. */
export function countRegularCardsFrom(cards: Card[], fromIndex: number): number {
  return cards.slice(fromIndex).filter((card) => !isAdCard(card)).length;
}

/** Ids of the regular cards before `fromIndex` (shown or about to be shown): excluded from new results. */
export function regularCardIdsBefore(cards: Card[], fromIndex: number): string[] {
  return cards
    .slice(0, fromIndex)
    .filter((card) => !isAdCard(card) && !!card.id && card.id !== EMPTY_CARD_ID)
    .map((card) => String(card.id));
}

/** Whether a response has no real cards (nothing, or only the backend's placeholder). */
export function hasNoCards(cards: Card[]): boolean {
  return cards.every((card) => card.id === EMPTY_CARD_ID);
}

/**
 * The regular cards to put from `fromIndex` on: the fresh ones not kept before it, then,
 * if they are fewer than the cards they replace (the visitor swiped on, or the feed was
 * refilled while the request was running), the replaced cards themselves. The feed never
 * gets shorter: after the last refill, dropped cards would never come back.
 */
export function refreshedUpcomingCards(cards: Card[], fromIndex: number, freshCards: Card[]): Card[] {
  const kept = new Set(regularCardIdsBefore(cards, fromIndex));
  const fresh = freshCards.filter((card) => card.id && !kept.has(String(card.id)));
  const freshIds = new Set(fresh.map((card) => String(card.id)));
  const replaced = cards.slice(fromIndex).filter((card) => !isAdCard(card) && !freshIds.has(String(card.id)));
  return [...fresh, ...replaced].slice(0, countRegularCardsFrom(cards, fromIndex));
}

function nextAdSlotIndex(cards: Card[]): number {
  let max = -1;
  for (const card of cards) {
    const match = isAdCard(card) ? /^ad_slot_(\d+)$/.exec(String(card.id)) : null;
    if (match) max = Math.max(max, Number(match[1]));
  }
  return max + 1;
}

/**
 * Keeps `cards` up to `fromIndex` and replaces the rest with `freshCards`
 * (recommended order). Ad slots continue the same rhythm as in the initial
 * feed (every `adsInterval`-th position), unless ads are off or were removed
 * from the feed (e.g. the ad limit was reached).
 */
export function mergeUpcomingCards(
  cards: Card[],
  fromIndex: number,
  freshCards: Card[],
  adsConfig: AdsConfig | null,
): Card[] {
  const kept = cards.slice(0, fromIndex);
  const keptIds = new Set(kept.map((card) => card.id));
  const seen = new Set<string | undefined>();
  const regular = freshCards.filter((card) => {
    if (isAdCard(card) || !card.id || card.id === EMPTY_CARD_ID || keptIds.has(card.id) || seen.has(card.id)) return false;
    seen.add(card.id);
    return true;
  });

  const adsActive =
    !!adsConfig?.adsEnabled &&
    adsConfig.adsInterval >= 2 &&
    adsConfig.campaignIds.length > 0 &&
    cards.some((card) => isAdCard(card));
  if (!adsActive) return [...kept, ...regular];

  const result: Card[] = [...kept];
  let adSlotIndex = nextAdSlotIndex(cards);
  let i = 0;
  while (i < regular.length) {
    const position = result.length + 1;
    if (position % adsConfig!.adsInterval === 0) {
      const campaignId = adsConfig!.campaignIds[Math.floor(Math.random() * adsConfig!.campaignIds.length)];
      const placeholder: AdCard = { id: `ad_slot_${adSlotIndex++}`, type: 'ad', campaignId };
      result.push(placeholder);
    } else {
      result.push(regular[i++]);
    }
  }
  return result;
}
