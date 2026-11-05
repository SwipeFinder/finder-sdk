import { Card } from "./card";

export type SwipeDirection = 'left' | 'right' | 'up' | 'down';

export interface SwipeOptionConfig {
  enabled: boolean;
  gesture: boolean;
  label: string;
}

export interface SwipeHistoryEntry {
  card: Card;
  direction: SwipeDirection;
  timestamp: number;
}
/**
 * Imperative handle exposed by the swipeable feed so views rendered on top of
 * it (e.g. the card detail view) can swipe the active card on its behalf.
 */
export interface FeedSwipeController {
  /** Whether `card` is the active card and a swipe gesture is allowed in `direction` */
  canSwipe: (card: Card, direction: SwipeDirection) => boolean;
  /** Label configured for `direction` (shown while dragging) */
  getLabel: (direction: SwipeDirection) => string;
  /** Swipes `card` in `direction` exactly like a gesture would. Returns false when not possible. */
  swipe: (card: Card, direction: SwipeDirection) => boolean;
}
