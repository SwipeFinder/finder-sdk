import { describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import {
  addSavedCard,
  clearSavedCards,
  getSavedCards,
  removeSavedCard,
  useSavedCards,
} from '../../src/services/savedCardsStore';
import { adCard, articleCard, imageCard } from '../fixtures';

describe('savedCardsStore', () => {
  it('starts empty', () => {
    expect(getSavedCards('f-1')).toEqual([]);
  });

  it('adds cards and ignores duplicates and ads', () => {
    addSavedCard(imageCard(), 'f-1');
    addSavedCard(imageCard(), 'f-1');
    addSavedCard(adCard(), 'f-1');
    addSavedCard(articleCard(), 'f-1');

    expect(getSavedCards('f-1').map((c) => c.id)).toEqual(['img-1', 'art-1']);
  });

  it('keeps finders separate', () => {
    addSavedCard(imageCard(), 'f-1');
    expect(getSavedCards('f-2')).toEqual([]);
    expect(getSavedCards()).toEqual([]);
  });

  it('removes and clears cards', () => {
    addSavedCard(imageCard(), 'f-1');
    addSavedCard(articleCard(), 'f-1');

    removeSavedCard('img-1', 'f-1');
    expect(getSavedCards('f-1').map((c) => c.id)).toEqual(['art-1']);

    clearSavedCards('f-1');
    expect(getSavedCards('f-1')).toEqual([]);
  });

  it('tolerates corrupted or non-array storage', () => {
    window.localStorage.setItem('swipefinder:saved:f-1', '{broken');
    expect(getSavedCards('f-1')).toEqual([]);
    window.localStorage.setItem('swipefinder:saved:f-1', '{"a":1}');
    expect(getSavedCards('f-1')).toEqual([]);
  });

  it('notifies listeners on change', () => {
    const listener = vi.fn();
    window.addEventListener('swipefinder:saved-changed', listener);
    addSavedCard(imageCard(), 'f-1');
    window.removeEventListener('swipefinder:saved-changed', listener);
    expect(listener).toHaveBeenCalledTimes(1);
  });

  describe('useSavedCards', () => {
    it('reflects changes made through the hook and from elsewhere', () => {
      const { result } = renderHook(() => useSavedCards('f-1'));
      expect(result.current.savedCards).toEqual([]);

      act(() => result.current.add(imageCard()));
      expect(result.current.savedCards.map((c) => c.id)).toEqual(['img-1']);

      act(() => addSavedCard(articleCard(), 'f-1'));
      expect(result.current.savedCards.map((c) => c.id)).toEqual(['img-1', 'art-1']);

      act(() => result.current.remove('img-1'));
      expect(result.current.savedCards.map((c) => c.id)).toEqual(['art-1']);

      act(() => result.current.clear());
      expect(result.current.savedCards).toEqual([]);
    });

    it('syncs on cross-tab storage events', () => {
      const { result } = renderHook(() => useSavedCards('f-1'));
      act(() => {
        window.localStorage.setItem('swipefinder:saved:f-1', JSON.stringify([imageCard()]));
        window.dispatchEvent(new StorageEvent('storage'));
      });
      expect(result.current.savedCards).toHaveLength(1);
    });
  });
});
