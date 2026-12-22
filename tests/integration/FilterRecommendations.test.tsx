import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { DataProvider, useData } from '../../src/contexts/DataContext';
import { DataService } from '../../src/services/DataService';

const swipes = [{ cardId: 'a', direction: 'right' as const }];

function setup(engineOn: boolean, filtered: Array<Array<{ id: string }>>) {
  const service = new DataService();
  vi.spyOn(service, 'loadFinderFromApi').mockResolvedValue({
    finder: null, cards: [], locations: [], categories: [], adsConfig: null, pagination: null,
    recommendationEnabled: engineOn,
  });
  const load = vi.spyOn(service, 'loadCardsByCategories');
  for (const cards of filtered) load.mockResolvedValueOnce({ cards: cards as never, locations: [], categories: [], pagination: null });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <DataProvider dataService={service} finderId="f" backendUrl="https://b" sessionId="session-1" visitorId="visitor-1">{children}</DataProvider>
  );
  return { load, ...renderHook(() => useData(), { wrapper }) };
}

describe('filter change with the recommendation engine', () => {
  afterEach(() => vi.restoreAllMocks());

  const filter = async (engineOn: boolean, filtered: Array<Array<{ id: string }>>) => {
    const { load, result } = setup(engineOn, filtered);
    await waitFor(() => expect(result.current.isInitiallyLoaded && !result.current.loading).toBe(true));
    await act(() => result.current.loadCardsByCategories(['cat'], undefined, swipes));
    return { visitors: load.mock.calls.map((call) => call[4]), cards: result.current.cards };
  };

  it('ranks the new feed for the same visitor', async () => {
    const { visitors } = await filter(true, [[{ id: 'x' }]]);
    expect(visitors).toEqual([{ sessionId: 'session-1', visitorId: 'visitor-1', interactions: swipes }]);
  });

  it('shows swiped cards again when nothing else is left in the category', async () => {
    const { visitors, cards } = await filter(true, [[], [{ id: 'a' }]]);
    expect(visitors.map((v) => v?.interactions)).toEqual([swipes, []]);
    expect(cards.map((c) => c.id)).toEqual(['a']);
  });

  it('sends nothing about the visitor when the engine is off', async () => {
    const { visitors } = await filter(false, [[{ id: 'x' }]]);
    expect(visitors).toEqual([undefined]);
  });
});
