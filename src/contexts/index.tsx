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
  /** Backend URL for API calls */
  backendUrl: string;
  /** Finder ID */
  finderId: string;
  /** Preset category IDs to force-filter cards from the API */
  presetCategoryIds?: string[];
  /** If true, consent is granted by default and events are sent immediately. Defaults to true. */
  collectEvents?: boolean;
  /** If true, ad slots are never injected into the feed and the /serve endpoint is never called. Defaults to false. */
  disableAds?: boolean;
}

export const AppProviders: React.FC<AppProvidersProps> = ({ 
  children, 
  monitorService, 
  dataService,
  backendUrl,
  finderId,
  presetCategoryIds,
  collectEvents,
  disableAds,
}) => {
  return (
    <DataProvider 
      dataService={dataService} 
      finderId={finderId}
      backendUrl={backendUrl}
      presetCategoryIds={presetCategoryIds}
      disableAds={disableAds}
    >
      <AppStateProvider>
        <UIProvider>
          <MonitoringProvider 
            monitorService={monitorService}
            finderId={finderId}
            collectEvents={collectEvents}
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
