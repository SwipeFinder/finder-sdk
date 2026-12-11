import React from 'react';
import { createRoot, Root } from 'react-dom/client';
import { MainBootstrap, MainBootstrapProps } from '../containers/MainBootstrap/MainBootstrap';
import { MonitorService, DEFAULT_MONITOR_URL } from '../services/MonitorService';
import { DataService } from '../services/DataService';

export { DEFAULT_MONITOR_URL };

// Extract optional config props from MainBootstrapProps (excluding required service props and IDs)
export type SwipeFinderConfig = Omit<
  MainBootstrapProps,
  'monitorService' | 'dataService' | 'backendUrl' | 'campaignId' | 'campaignCreativeSetId' | 'finderId'
>;

export interface SwipeFinderOptions extends SwipeFinderConfig {
  /** Backend URL for API calls */
  backendUrl: string;
  /** Finder ID */
  finderId: string;
  /** Signed preview token; requests carrying it are not charged as Finder views */
  previewToken?: string;
  /** DOM element where MainBootstrap will be rendered */
  element: HTMLElement;
}

/**
 * Initialize Swipefinder SDK
 * @param options - Configuration options including backend URL, campaign IDs, finder ID and DOM element
 * @returns Cleanup function to unmount the React app
 */
export function initSwipeFinder(options: SwipeFinderOptions): () => void {
  const { backendUrl, finderId, element, monitorUrl = DEFAULT_MONITOR_URL, previewToken, ...config } = options;

  // Validate element
  if (!element || !(element instanceof HTMLElement)) {
    throw new Error('Invalid element provided. Must be an HTMLElement.');
  }

  // Create service instances
  const monitorService = new MonitorService(monitorUrl);
  const dataService = new DataService(previewToken);

  // Create React root and render
  const root: Root = createRoot(element);
  
  root.render(
    React.createElement(MainBootstrap, {
      monitorService,
      dataService,
      backendUrl,
      finderId,
      ...config,
    })
  );

  // Return cleanup function
  return () => {
    root.unmount();
  };
}

// Floating launcher (button + modal layer above the publisher page)
export { initSwipeFinderLauncher } from './launcher';
export type { SwipeFinderLauncher, SwipeFinderLauncherOptions } from './launcher';

// Export types for consumers
export type { MainBootstrapProps } from '../containers/MainBootstrap/MainBootstrap';
export type { ApiResponse } from '../types/api';
export { MainBootstrap as SwipeFinder } from '../containers/MainBootstrap/MainBootstrap';;
export { MonitorService } from '../services/MonitorService';
export { DataService } from '../services/DataService';
export { UsageMeter } from '../services/UsageMeter';
export type { FinderUIConfig, TextTransform, FontWeight } from '../types/FeedUIConfig';
export type { Card } from '../types/card';
export type { Category } from '../types/category';
