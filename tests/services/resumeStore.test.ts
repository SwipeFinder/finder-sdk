import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  clearResumeState,
  consumeResumeState,
  hasResumeState,
  peekResumeState,
  saveResumeState,
} from '../../src/services/resumeStore';
import { articleCard } from '../fixtures';

const TWO_HOURS = 2 * 60 * 60 * 1000;

describe('resumeStore', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('saves and peeks the state for a finder', () => {
    const card = articleCard();
    saveResumeState({ finderId: 'f-1', card, view: 'map', url: card.url });

    expect(hasResumeState('f-1')).toBe(true);
    expect(peekResumeState('f-1')).toMatchObject({
      card,
      location: null,
      view: 'map',
      url: card.url,
      pageUrl: `${window.location.origin}${window.location.pathname}${window.location.search}`,
    });
    // peek does not remove
    expect(hasResumeState('f-1')).toBe(true);
  });

  it('prefers sessionStorage', () => {
    saveResumeState({ finderId: 'f-1', card: articleCard() });
    expect(window.sessionStorage.getItem('swipefinder:resume:f-1')).not.toBeNull();
    expect(window.localStorage.getItem('swipefinder:resume:f-1')).toBeNull();
  });

  it('scopes state per finder and uses a shared key without finder id', () => {
    saveResumeState({ finderId: 'f-1', card: articleCard() });
    expect(hasResumeState('f-2')).toBe(false);
    expect(hasResumeState()).toBe(false);

    saveResumeState({ card: articleCard({ id: 'other' }) });
    expect(peekResumeState(null)?.card.id).toBe('other');
  });

  it('consume returns the state only once', () => {
    saveResumeState({ finderId: 'f-1', card: articleCard() });
    expect(consumeResumeState('f-1')?.card.id).toBe('art-1');
    expect(consumeResumeState('f-1')).toBeNull();
  });

  it('clear removes the state', () => {
    saveResumeState({ finderId: 'f-1', card: articleCard() });
    clearResumeState('f-1');
    expect(hasResumeState('f-1')).toBe(false);
  });

  it('expires after two hours and removes the stale entry', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T10:00:00Z'));
    saveResumeState({ finderId: 'f-1', card: articleCard() });

    vi.setSystemTime(Date.now() + TWO_HOURS);
    expect(hasResumeState('f-1')).toBe(true);

    vi.setSystemTime(Date.now() + 1);
    expect(hasResumeState('f-1')).toBe(false);
    expect(window.sessionStorage.getItem('swipefinder:resume:f-1')).toBeNull();
  });

  it('ignores state saved on a different page', () => {
    window.sessionStorage.setItem(
      'swipefinder:resume:f-1',
      JSON.stringify({ card: articleCard(), pageUrl: 'https://other.example.com/', savedAt: Date.now() }),
    );
    expect(hasResumeState('f-1')).toBe(false);
  });

  it('ignores the URL hash when matching the page', () => {
    saveResumeState({ finderId: 'f-1', card: articleCard() });
    window.location.hash = '#section';
    expect(hasResumeState('f-1')).toBe(true);
    window.location.hash = '';
  });

  it('ignores corrupted entries', () => {
    window.sessionStorage.setItem('swipefinder:resume:f-1', '{not json');
    expect(peekResumeState('f-1')).toBeNull();
  });

  it('falls back to localStorage when sessionStorage is full', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementationOnce(() => {
      throw new DOMException('QuotaExceededError');
    });
    saveResumeState({ finderId: 'f-1', card: articleCard() });
    expect(window.localStorage.getItem('swipefinder:resume:f-1')).not.toBeNull();
    expect(hasResumeState('f-1')).toBe(true);
  });

  it('does nothing without a card', () => {
    saveResumeState({ finderId: 'f-1', card: undefined as any });
    expect(hasResumeState('f-1')).toBe(false);
  });
});
