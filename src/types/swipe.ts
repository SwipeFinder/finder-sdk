import { Card } from "./card";

export type SwipeDirection = 'left' | 'right' | 'up' | 'down';

export interface SwipeOptionConfig {
  enabled: boolean;
  gesture: boolean;
  label: string;
}

export interface SwipeHistoryEntry {
  card: Card;
  direction: SwipeDirection;
  timestamp: number;
}