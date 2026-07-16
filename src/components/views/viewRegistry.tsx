import React from 'react';
import { FeedIcon, MapIcon, SearchIcon, SavedIcon, NavIconProps } from '../BottomNav/icons';

/**
 * Identifier for every top-level view the app can show. The bottom navigation
 * bar and the view router in SwippingJourney are both driven by this union, so
 * adding a new view is a matter of extending {@link ViewKey} and appending an
 * entry to {@link VIEWS}.
 */
export type ViewKey = 'feed' | 'map' | 'search' | 'saved';

export interface ViewMeta {
  /** Stable identifier used by the router and navigation bar */
  key: ViewKey;
  /** Human readable label shown in the navigation bar */
  label: string;
  /** Icon rendered in the navigation bar and view header */
  Icon: React.FC<NavIconProps>;
  /** Gradient start color for the active pill / view header */
  accentFrom: string;
  /** Gradient end color for the active pill / view header */
  accentTo: string;
}

/**
 * Single source of truth for the available views, in display order.
 * "Feed" is intentionally first so it is the default landing view.
 */
export const VIEWS: ViewMeta[] = [
  { key: 'feed', label: 'Feed', Icon: FeedIcon, accentFrom: '#f59e0b', accentTo: '#f97316' },
  { key: 'map', label: 'Map', Icon: MapIcon, accentFrom: '#0ea5e9', accentTo: '#14b8a6' },
  { key: 'search', label: 'Search', Icon: SearchIcon, accentFrom: '#6366f1', accentTo: '#8b5cf6' },
  { key: 'saved', label: 'Saved', Icon: SavedIcon, accentFrom: '#f43f5e', accentTo: '#ec4899' },
];

/** The view shown when the app first mounts. */
export const DEFAULT_VIEW: ViewKey = 'feed';

/** Lookup helper for a view's metadata by key. */
export const getViewMeta = (key: ViewKey): ViewMeta =>
  VIEWS.find((v) => v.key === key) ?? VIEWS[0];
