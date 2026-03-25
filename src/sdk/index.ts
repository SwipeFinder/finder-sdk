import React from 'react';
import { createRoot, Root } from 'react-dom/client';
import { MainBootstrap, MainBootstrapProps } from '../containers/MainBootstrap/MainBootstrap';
import { MonitorService } from '../services/MonitorService';
import { DataService } from '../services/DataService';
import { ApiResponse } from '../types/api';
import '../global.css';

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
  /** DOM element where MainBootstrap will be rendered */
  element: HTMLElement;
  /**
   * Pre-loaded data matching the API response structure (`ApiResponse`).
   * When provided, the component will use this data instead of fetching from the backend.
   */
  data?: ApiResponse;
}

/**
 * Initialize SwipeFinder SDK
 * @param options - Configuration options including backend URL, campaign IDs, finder ID and DOM element
 * @returns Cleanup function to unmount the React app
 */
export function initSwipeFinder(options: SwipeFinderOptions): () => void {
  const { backendUrl, finderId, element, data, ...config } = options;

  // Validate element
  if (!element || !(element instanceof HTMLElement)) {
    throw new Error('Invalid element provided. Must be an HTMLElement.');
  }

  // Create service instances
  const monitorService = new MonitorService();
  const dataService = new DataService();

  // Create React root and render
  const root: Root = createRoot(element);
  
  root.render(
    React.createElement(MainBootstrap, {
      monitorService,
      dataService,
      backendUrl,
      finderId,
      data,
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
export type { ApiResponse } from '../types/api';
export { MainBootstrap as SwipeFinder } from '../containers/MainBootstrap/MainBootstrap';;
export { MonitorService } from '../services/MonitorService';
export { DataService } from '../services/DataService';
export type { FinderUIConfig } from '../types/FeedUIConfig';
export type { Card } from '../types/card';
export type { Category } from '../types/category';
