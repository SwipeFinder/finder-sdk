import React, { ReactNode } from 'react';
import { DataProvider } from './DataContext';
import { AppStateProvider } from './AppStateContext';
import { UIProvider } from './UIContext';
import { MonitoringProvider } from './MonitoringContext';
import { MonitorService } from '../services/MonitorService';
import { DataService } from '../services/DataService';
import { ApiResponse } from '../types/api';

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
  /** Pre-loaded data matching the API response structure. When provided, no API call is made. */
  data?: ApiResponse;
}

export const AppProviders: React.FC<AppProvidersProps> = ({ 
  children, 
  monitorService, 
  dataService,
  backendUrl,
  finderId,
  data,
}) => {
  return (
    <DataProvider 
      dataService={dataService} 
      finderId={finderId}
      backendUrl={backendUrl}
      data={data}
    >
      <AppStateProvider>
        <UIProvider>
          <MonitoringProvider 
            monitorService={monitorService}
            finderId={finderId}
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
