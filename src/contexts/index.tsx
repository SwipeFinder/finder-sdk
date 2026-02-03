import React, { ReactNode } from 'react';
import { DataProvider } from './DataContext';
import { AppStateProvider } from './AppStateContext';
import { UIProvider } from './UIContext';
import { MonitoringProvider } from './MonitoringContext';
import { MonitorService } from '../services/MonitorService';
import { DataService } from '../services/DataService';

/**
 * AppProviders - Wraps all context providers in the correct order
 * Provider order matters: outer providers can use inner providers
 */
export interface AppProvidersProps {
  children: ReactNode;
  monitorService: MonitorService;
  dataService: DataService;
}

export const AppProviders: React.FC<AppProvidersProps> = ({ children, monitorService, dataService }) => {
  // Get campaign metadata from URL params or window
  const getCampaignMetadata = (): {
    campaignId: string | null;
    campaignCreativeSetId: string | null;
    creationId: string | null;
  } => {
    if (typeof window === 'undefined') {
      return { campaignId: null, campaignCreativeSetId: null, creationId: null };
    }

    const urlParams = new URLSearchParams(window.location.search);
    const campaignId = urlParams.get('campaignId') || (window as any).SWIPEFINDER_CAMPAIGN_ID || null;
    const campaignCreativeSetId = urlParams.get('campaignCreativeSetId') || (window as any).SWIPEFINDER_CAMPAIGN_CREATIVE_SET_ID || null;
    const creationId = urlParams.get('creative') || (window as any).SWIPEFINDER_CREATION_ID || null;

    return { campaignId, campaignCreativeSetId, creationId };
  };

  const { campaignId, campaignCreativeSetId, creationId } = getCampaignMetadata();

  return (
    <DataProvider dataService={dataService} creationId={creationId}>
      <AppStateProvider>
        <UIProvider>
          <MonitoringProvider 
            monitorService={monitorService}
            campaignId={campaignId}
            campaignCreativeSetId={campaignCreativeSetId}
            creationId={creationId}
          >
            {children}
          </MonitoringProvider>
        </UIProvider>
      </AppStateProvider>
    </DataProvider>
  );
};

// Re-export all hooks for convenience
export { useData } from './DataContext';
export { useAppState } from './AppStateContext';
export { useUI } from './UIContext';
export { useMonitoring } from './MonitoringContext';

// Re-export providers for individual use if needed
export { DataProvider } from './DataContext';
export { AppStateProvider } from './AppStateContext';
export { UIProvider } from './UIContext';
export { MonitoringProvider } from './MonitoringContext';
