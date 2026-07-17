import { useCallback, useEffect, useState } from 'react';
import { Card } from '../types/card';
import { isAdCard } from '../guards/cardType.guard';

const KEY_PREFIX = 'swipefinder:saved';
const EVENT_NAME = 'swipefinder:saved-changed';

function storageKey(finderId?: string): string {
  return finderId ? `${KEY_PREFIX}:${finderId}` : KEY_PREFIX;
}

function readStore(finderId?: string): Card[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(storageKey(finderId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Card[]) : [];
  } catch {
    return [];
  }
}

function writeStore(cards: Card[], finderId?: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(storageKey(finderId), JSON.stringify(cards));
    window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: { finderId } }));
  } catch {
    /* ignore quota / serialization errors */
  }
}

/** Returns the list of saved (right-swiped) cards for a finder. */
export function getSavedCards(finderId?: string): Card[] {
  return readStore(finderId);
}

/** Persist a right-swiped card. Ads and duplicates are ignored. */
export function addSavedCard(card: Card, finderId?: string): void {
  if (!card || isAdCard(card)) return;
  const current = readStore(finderId);
  if (card.id && current.some((c) => c.id === card.id)) return;
  writeStore([...current, card], finderId);
}

/** Remove a saved card by id. */
export function removeSavedCard(cardId: string, finderId?: string): void {
  const current = readStore(finderId);
  writeStore(current.filter((c) => c.id !== cardId), finderId);
}

/** Clear all saved cards for a finder. */
export function clearSavedCards(finderId?: string): void {
  writeStore([], finderId);
}

/**
 * React hook that returns the saved cards and stays in sync with localStorage,
 * including updates from other tabs and other components in the same tab.
 */
export function useSavedCards(finderId?: string): {
  savedCards: Card[];
  remove: (cardId: string) => void;
  clear: () => void;
  add: (card: Card) => void;
} {
  const [savedCards, setSavedCards] = useState<Card[]>(() => readStore(finderId));

  useEffect(() => {
    const sync = () => setSavedCards(readStore(finderId));
    sync();
    window.addEventListener(EVENT_NAME, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(EVENT_NAME, sync);
      window.removeEventListener('storage', sync);
    };
  }, [finderId]);

  const remove = useCallback((cardId: string) => removeSavedCard(cardId, finderId), [finderId]);
  const clear = useCallback(() => clearSavedCards(finderId), [finderId]);
  const add = useCallback((card: Card) => addSavedCard(card, finderId), [finderId]);

  return { savedCards, remove, clear, add };
}
