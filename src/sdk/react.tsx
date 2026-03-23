import React, { useMemo } from 'react';
import { MainBootstrap } from '../containers/MainBootstrap/MainBootstrap';
import { MonitorService } from '../services/MonitorService';
import { DataService } from '../services/DataService';
import type { SwipeFinderConfig } from './index';
import type { ApiResponse } from '../types/api';
import '../global.css';

export interface SwipeFinderProps extends SwipeFinderConfig {
  /** Backend URL for API calls */
  backendUrl: string;
  /** Finder ID */
  finderId: string;
  /** Additional CSS class name */
  className?: string;
  /**
   * Pre-loaded data matching the API response structure (`ApiResponse`).
   * When provided, the component will use this data instead of fetching from the backend.
   * Updating this prop will reactively update the component's internal state.
   */
  data?: ApiResponse;
}

/**
 * SwipeFinder React Component
 *
 * Use this component to embed SwipeFinder directly in your React application.
 *
 * @example
 * ```tsx
 * import { SwipeFinder } from 'finder-sdk/react';
 *
 * function App() {
 *   return (
 *     <SwipeFinder
 *       backendUrl="https://api.example.com"
 *       finderId="my-finder-id"
 *     />
 *   );
 * }
 * ```
 *
 * @example With pre-loaded data (skips API call):
 * ```tsx
 * import { SwipeFinder } from 'finder-sdk/react';
 * import type { ApiResponse } from 'finder-sdk/react';
 *
 * function App({ apiData }: { apiData: ApiResponse }) {
 *   return (
 *     <SwipeFinder
 *       backendUrl="https://api.example.com"
 *       finderId="my-finder-id"
 *       data={apiData}
 *     />
 *   );
 * }
 * ```
 */
export const SwipeFinder: React.FC<SwipeFinderProps> = ({
  backendUrl,
  finderId,
  className,
  data,
  ...config
}) => {
  const monitorService = useMemo(() => new MonitorService(), []);
  const dataService = useMemo(() => new DataService(), []);

  return (
    <MainBootstrap
      monitorService={monitorService}
      dataService={dataService}
      backendUrl={backendUrl}
      finderId={finderId}
      className={className}
      data={data}
      {...config}
    />
  );
};

// Re-export types for convenience
export type { SwipeFinderConfig };
export type { MainBootstrapProps } from '../containers/MainBootstrap/MainBootstrap';
export type { ApiResponse } from '../types/api';

