import React from 'react';
import { createRoot, Root } from 'react-dom/client';
import { MainBootstrap, MainBootstrapProps } from '../containers/MainBootstrap/MainBootstrap';
import { DefaultMonitorService } from '../services/MonitorService';
import { DefaultDataService } from '../services/DataService';
import '../global.css';

// Extract optional config props from MainBootstrapProps (excluding required service props and IDs)
export type SwipeFinderConfig = Omit<
  MainBootstrapProps,
  'monitorService' | 'dataService' | 'campaignId' | 'campaignCreativeSetId' | 'creationId'
>;

export interface SwipeFinderOptions extends SwipeFinderConfig {
  /** Campaign ID */
  campaignId: string;
  /** Campaign creative set ID */
  campaignCreativeSetId: string;
  /** Creation ID */
  creationId: string;
  /** DOM element where MainBootstrap will be rendered */
  element: HTMLElement;
}

/**
 * Initialize SwipeFinder SDK
 * @param options - Configuration options including campaign IDs and DOM element
 * @returns Cleanup function to unmount the React app
 */
export function initSwipeFinder(options: SwipeFinderOptions): () => void {
  const { campaignId, campaignCreativeSetId, creationId, element, ...config } = options;

  // Validate element
  if (!element || !(element instanceof HTMLElement)) {
    throw new Error('Invalid element provided. Must be an HTMLElement.');
  }

  // Create service instances
  const monitorService = new DefaultMonitorService();
  const dataService = new DefaultDataService();

  // Create React root and render
  const root: Root = createRoot(element);
  
  root.render(
    React.createElement(MainBootstrap, {
      monitorService,
      dataService,
      campaignId,
      campaignCreativeSetId,
      creationId,
      ...config,
    })
  );

  // Return cleanup function
  return () => {
    root.unmount();
  };
}

// Export types for consumers
export type { MainBootstrapProps } from '../containers/MainBootstrap/MainBootstrap';
