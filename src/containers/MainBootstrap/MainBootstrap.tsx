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
import styles from './MainBootstrap.module.css';

export interface MainBootstrapProps extends Omit<SwippingJourneyProps, 'cards' | 'creation' | 'categories'> {
  /** Monitor service instance */
  monitorService: MonitorService;
  /** Data service instance */
  dataService: DataService;
  /** Initial cards to load - if not provided, will be loaded from dataService */
  initialCards?: Card[];
  /** Initial creation to load - if not provided, will be loaded from dataService */
  initialCreation?: any | null;
  /** Initial categories to load - if not provided, will be loaded from dataService */
  initialCategories?: Category[];
  /** Campaign ID for monitoring - if not provided, will be extracted from URL params or window */
  campaignId?: string | null;
  /** Campaign creative set ID for monitoring - if not provided, will be extracted from URL params or window */
  campaignCreativeSetId?: string | null;
  /** Creation ID - if not provided, will be extracted from URL params or window */
  creationId?: string | null;
  /** Additional CSS class name */
  className?: string;
}

/**
 * Inner component that reads from contexts and passes props to SwippingJourney
 */
const SwippingJourneyWithContext: React.FC<Omit<SwippingJourneyProps, 'cards' | 'creation' | 'categories'>> = (props) => {
  const { filteredCards, creation, categories } = useData();

  return (
    <SwippingJourney
      {...props}
      cards={filteredCards}
      creation={creation}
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
  initialCards = [],
  initialCreation = null,
  initialCategories = [],
  campaignId: providedCampaignId,
  campaignCreativeSetId: providedCampaignCreativeSetId,
  creationId: providedCreationId,
  className = '',
  ...swippingJourneyProps
}) => {
  // Get campaign metadata from URL params or window if not provided
  const getCampaignMetadata = (): {
    campaignId: string | null;
    campaignCreativeSetId: string | null;
    creationId: string | null;
  } => {
    if (typeof window === 'undefined') {
      return {
        campaignId: providedCampaignId || null,
        campaignCreativeSetId: providedCampaignCreativeSetId || null,
        creationId: providedCreationId || null,
      };
    }

    const urlParams = new URLSearchParams(window.location.search);
    const campaignId =
      providedCampaignId ||
      urlParams.get('campaignId') ||
      (window as any).SWIPEFINDER_CAMPAIGN_ID ||
      null;
    const campaignCreativeSetId =
      providedCampaignCreativeSetId ||
      urlParams.get('campaignCreativeSetId') ||
      (window as any).SWIPEFINDER_CAMPAIGN_CREATIVE_SET_ID ||
      null;
    const creationId =
      providedCreationId ||
      urlParams.get('creative') ||
      (window as any).SWIPEFINDER_CREATION_ID ||
      null;

    return { campaignId, campaignCreativeSetId, creationId };
  };

  const { campaignId, campaignCreativeSetId, creationId } = getCampaignMetadata();

  return (
    <div className={styles.mainBootstrap}>
      <DataProvider
        dataService={dataService}
        creationId={creationId}
        initialCards={initialCards}
        initialCreation={initialCreation}
        initialCategories={initialCategories}
      >
        <AppStateProvider
          initialMuted={swippingJourneyProps.initialMuted}
          initialVolume={0.5}
        >
          <MonitoringProvider
            monitorService={monitorService}
            campaignId={campaignId}
            campaignCreativeSetId={campaignCreativeSetId}
            creationId={creationId}
          >
            <SwippingJourneyWithContext {...swippingJourneyProps} />
          </MonitoringProvider>
        </AppStateProvider>
      </DataProvider>
    </div>
  );
};
