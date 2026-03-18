import React, { useMemo } from 'react';
import { MainBootstrap } from '../containers/MainBootstrap/MainBootstrap';
import { MonitorService } from '../services/MonitorService';
import { DataService } from '../services/DataService';
import type { SwipeFinderConfig } from './index';
import '../global.css';

export interface SwipeFinderProps extends SwipeFinderConfig {
  /** Backend URL for API calls */
  backendUrl: string;
  /** Finder ID */
  finderId: string;
  /** Additional CSS class name */
  className?: string;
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
 */
export const SwipeFinder: React.FC<SwipeFinderProps> = ({
  backendUrl,
  finderId,
  className,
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
      {...config}
    />
  );
};

// Re-export types for convenience
export type { SwipeFinderConfig };
export type { MainBootstrapProps } from '../containers/MainBootstrap/MainBootstrap';

