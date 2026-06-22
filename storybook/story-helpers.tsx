import React, { ReactNode } from 'react';
import { Card } from '../src/types/card';
import { Category } from '../src/types/category';
import { FinderUIConfig } from '../src/types/FeedUIConfig';
import { SwipeDirection, SwipeHistoryEntry } from '../src/types/swipe';
import { DataService } from '../src/services/DataService';
import { MonitorService } from '../src/services/MonitorService';
import { DataProvider } from '../src/contexts/DataContext';
import { AppStateProvider } from '../src/contexts/AppStateContext';
import { UIProvider } from '../src/contexts/UIContext';
import { MonitoringProvider } from '../src/contexts/MonitoringContext';

export class StoryDataService extends DataService {
  constructor(
    private readonly finder: FinderUIConfig,
    private readonly cards: Card[],
    private readonly categories: Category[]
  ) {
    super();
  }

  override async loadFinderFromApi() {
    return {
      finder: this.finder,
      cards: this.cards,
      categories: this.categories,
      adsConfig: null,
    };
  }
}

export class StoryMonitorService extends MonitorService {
  override sendEvent(): void {
    // no-op in Storybook
  }
}

export const StoryFrame: React.FC<{
  width?: number;
  height?: number;
  children: ReactNode;
}> = ({ width = 300, height = 600, children }) => (
  <div
    style={{
      width,
      height,
      border: '1px solid #ccc',
      borderRadius: '8px',
      overflow: 'hidden',
      position: 'relative',
    }}
  >
    {children}
  </div>
);

export const WithFinderProviders: React.FC<{
  finder: FinderUIConfig;
  cards: Card[];
  categories: Category[];
  children: ReactNode;
}> = ({ finder, cards, categories, children }) => {
  const dataService = new StoryDataService(finder, cards, categories);
  const monitorService = new StoryMonitorService();

  return (
    <DataProvider
      dataService={dataService}
      finderId="storybook-finder"
      backendUrl="https://api.example.com"
      initialCards={cards}
      initialFinder={finder}
      initialCategories={categories}
    >
      <AppStateProvider>
        <UIProvider>
          <MonitoringProvider monitorService={monitorService} finderId="storybook-finder">
            {children}
          </MonitoringProvider>
        </UIProvider>
      </AppStateProvider>
    </DataProvider>
  );
};

export const createGetCardsByDirection = (swipeHistory: SwipeHistoryEntry[]) =>
  (direction: SwipeDirection): Card[] =>
    swipeHistory.filter((entry) => entry.direction === direction).map((entry) => entry.card);
