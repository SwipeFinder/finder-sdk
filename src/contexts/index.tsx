import React, { ReactNode, useEffect, useMemo, useState } from 'react';
import { DataProvider } from './DataContext';
import { AppStateProvider } from './AppStateContext';
import { UIProvider } from './UIContext';
import { MonitoringProvider } from './MonitoringContext';
import { MonitorService } from '../services/MonitorService';
import { DataService } from '../services/DataService';
import { UsageMeter } from '../services/UsageMeter';
import { createId, getVisitorId } from '../utils/visitorId';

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
  /**
   * If false, cards and ads shown aren't reported for credit billing (e.g. a preview inside
   * the Creator). Also off when the data service carries a preview token. Defaults to true.
   */
  meterUsage?: boolean;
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
  meterUsage = true,
}) => {
  const usageMeter = useMemo(
    () => (meterUsage && !dataService.hasPreviewToken && finderId && backendUrl
      ? new UsageMeter(UsageMeter.endpointFor(backendUrl, finderId))
      : null),
    [meterUsage, dataService, finderId, backendUrl],
  );

  // One session ID for both Finder events and /queue requests, so the backend can
  // join served cards with the visitor's swipes. The visitor ID is only stored
  // (DataProvider) when the recommendation engine is on for the Finder.
  const [sessionId] = useState(createId);
  const [visitorId] = useState(getVisitorId);

  useEffect(() => {
    if (!usageMeter) return;
    usageMeter.start();
    return () => usageMeter.stop();
  }, [usageMeter]);

  return (
    <DataProvider 
      dataService={dataService} 
      finderId={finderId}
      backendUrl={backendUrl}
      presetCategoryIds={presetCategoryIds}
      disableAds={disableAds}
      sessionId={sessionId}
      visitorId={visitorId}
    >
      <AppStateProvider>
        <UIProvider>
          <MonitoringProvider 
            monitorService={monitorService}
            finderId={finderId}
            collectEvents={collectEvents}
            usageMeter={usageMeter}
            sessionId={sessionId}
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
