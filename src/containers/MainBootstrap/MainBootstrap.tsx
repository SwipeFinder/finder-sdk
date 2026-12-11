import React from 'react';
import { SwippingJourney, SwippingJourneyProps } from '../SwippingJourney/SwippingJourney';
import { MonitorService, DEFAULT_MONITOR_URL } from '../../services/MonitorService';
import { DataService } from '../../services/DataService';
import styles from './MainBootstrap.module.css';
import classNames from 'classnames';
import { AppProviders } from '../../contexts';

export interface MainBootstrapProps extends Omit<SwippingJourneyProps, 'cards' | 'creation' | 'categories'> {
  /** Monitor service instance */
  monitorService?: MonitorService;
  /**
   * URL used to send campaign monitoring events. Ignored if `monitorService`
   * is provided. Defaults to the Swipefinder campaign monitor service.
   */
  monitorUrl?: string;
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
  /** If true, consent is granted by default and events are sent immediately. Defaults to true. */
  collectEvents?: boolean;
  /** If true, ad slots are never injected into the feed and the /serve endpoint is never called. Defaults to false. */
  disableAds?: boolean;
  /**
   * If false, cards and ads shown aren't reported to Swipefinder for credit billing.
   * Meant for previews (e.g. inside the Creator). Defaults to true.
   */
  meterUsage?: boolean;
}

export const MainBootstrap: React.FC<MainBootstrapProps> = ({
  monitorService,
  monitorUrl = DEFAULT_MONITOR_URL,
  dataService,
  backendUrl,
  finderId,
  categories,
  className = '',
  collectEvents = true,
  disableAds = false,
  meterUsage = true,
  ...journeyProps
}) => {
  const resolvedMonitorService = monitorService ?? new MonitorService(monitorUrl);
  return (
    <div className={classNames(styles.mainBootstrap, className)}>
      <AppProviders
       monitorService={resolvedMonitorService}
       dataService={dataService}
       backendUrl={backendUrl}
       finderId={finderId}
       presetCategoryIds={categories}
       collectEvents={collectEvents}
       disableAds={disableAds}
       meterUsage={meterUsage}
      >
        <SwippingJourney {...journeyProps} />
      </AppProviders>
    </div>
  );
};
