import React from 'react';
import { SwippingJourney, SwippingJourneyProps } from '../SwippingJourney/SwippingJourney';
import { AppStateProvider } from '../../contexts/AppStateContext';
import { MonitoringProvider } from '../../contexts/MonitoringContext';
import { DataProvider, useData } from '../../contexts/DataContext';
import { useAppState } from '../../contexts/AppStateContext';
import { MonitorService } from '../../services/MonitorService';
import { DataService } from '../../services/DataService';
import { Card } from '../../types/card';
import { Category } from '../../types/category';
import { FinderUIConfig } from '../../types/FeedUIConfig';
import styles from './MainBootstrap.module.css';

export interface MainBootstrapProps extends Omit<SwippingJourneyProps, 'cards' | 'creation' | 'categories'> {
  /** Monitor service instance */
  monitorService: MonitorService;
  /** Data service instance */
  dataService: DataService;
  /** Backend URL for API calls */
  backendUrl: string;
  /** Initial cards to load - if not provided, will be loaded from dataService */
  initialCards?: Card[];
  /** Initial finder to load - if not provided, will be loaded from dataService */
  initialFinder?: FinderUIConfig | null;
  /** Initial categories to load - if not provided, will be loaded from dataService */
  initialCategories?: Category[];
  /** Campaign ID for monitoring - if not provided, will be extracted from URL params */
  campaignId?: string | null;
  /** Campaign creative set ID for monitoring - if not provided, will be extracted from URL params */
  campaignCreativeSetId?: string | null;
  /** Finder ID - if not provided, will be extracted from URL params */
  finderId?: string | null;
  /** Additional CSS class name */
  className?: string;
}

/**
 * Inner component that reads from contexts and passes props to SwippingJourney
 */
const SwippingJourneyWithContext: React.FC<Omit<SwippingJourneyProps, 'cards' | 'creation' | 'categories'>> = (props) => {
  const { filteredCards, finder, categories } = useData();

  return (
    <SwippingJourney
      {...props}
      cards={filteredCards}
      creation={finder}
      categories={categories}
    />
  );
};

/**
 * MainBootstrap - Main container component that sets up all contexts and renders SwippingJourney
 * This is the main entry point for the application that handles all provider setup
 */
export const MainBootstrap: React.FC<MainBootstrapProps> = ({
  monitorService,
  dataService,
  backendUrl,
  initialCards = [],
  initialFinder = null,
  initialCategories = [],
  campaignId: providedCampaignId,
  campaignCreativeSetId: providedCampaignCreativeSetId,
  finderId: providedFinderId,
  className = '',
  ...swippingJourneyProps
}) => {
  // Get campaign metadata from URL params if not provided
  const getCampaignMetadata = (): {
    campaignId: string | null;
    campaignCreativeSetId: string | null;
    finderId: string | null;
  } => {
    if (typeof window === 'undefined') {
      return {
        campaignId: providedCampaignId || null,
        campaignCreativeSetId: providedCampaignCreativeSetId || null,
        finderId: providedFinderId || null,
      };
    }

    const urlParams = new URLSearchParams(window.location.search);
    const campaignId =
      providedCampaignId ||
      urlParams.get('campaignId') ||
      null;
    const campaignCreativeSetId =
      providedCampaignCreativeSetId ||
      urlParams.get('campaignCreativeSetId') ||
      null;
    const finderId =
      providedFinderId ||
      urlParams.get('finderId') ||
      urlParams.get('creative') ||
      null;

    return { campaignId, campaignCreativeSetId, finderId };
  };

  const { campaignId, campaignCreativeSetId, finderId } = getCampaignMetadata();

  return (
    <div className={styles.mainBootstrap}>
      <DataProvider
        dataService={dataService}
        finderId={finderId}
        backendUrl={backendUrl}
        initialCards={initialCards}
        initialFinder={initialFinder}
        initialCategories={initialCategories}
      >
        <AppStateProvider
          initialMuted={swippingJourneyProps.initialMuted}
          initialVolume={0.5}
        >
          <MonitoringProvider
            monitorService={monitorService}
            finderId={finderId}
          >
            <SwippingJourneyWithContext {...swippingJourneyProps} />
          </MonitoringProvider>
        </AppStateProvider>
      </DataProvider>
    </div>
  );
};
