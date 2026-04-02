import React from 'react';
import { SwippingJourney, SwippingJourneyProps } from '../SwippingJourney/SwippingJourney';
import { MonitorService } from '../../services/MonitorService';
import { DataService } from '../../services/DataService';
import styles from './MainBootstrap.module.css';
import classNames from 'classnames';
import { AppProviders } from '../../contexts';

export interface MainBootstrapProps extends Omit<SwippingJourneyProps, 'cards' | 'creation' | 'categories'> {
  /** Monitor service instance */
  monitorService?: MonitorService;
  /** Data service instance */
  dataService: DataService;
  /** Backend URL for API calls */
  backendUrl: string;
  /** Finder ID - if not provided, will be extracted from URL params */
  finderId: string;
  /** Preset category IDs – when set, cards are fetched only for these categories and the filter button is hidden */
  categories?: string[];
  /** Additional CSS class name */
  className?: string;
}

export const MainBootstrap: React.FC<MainBootstrapProps> = ({
  monitorService = new MonitorService(),
  dataService,
  backendUrl,
  finderId,
  categories,
  className = '',
}) => {
  return (
    <div className={classNames(styles.mainBootstrap, className)}>
      <AppProviders
       monitorService={monitorService}
       dataService={dataService}
       backendUrl={backendUrl}
       finderId={finderId}
       presetCategoryIds={categories}
      >
        <SwippingJourney />
      </AppProviders>
    </div>
  );
};
