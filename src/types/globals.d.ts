import { Creation, Card, Category } from '../lib/types';

declare global {
  interface Window {
    SWIPEFINDER_BACKEND_URL: string;
    SWIPEFINDER_CAMPAIGN_MONITOR_URL: string;
    SWIPEFINDER_CAMPAIGN_ID: string;
    SWIPEFINDER_CAMPAIGN_CREATIVE_SET_ID: string;
    SWIPEFINDER_CREATION_ID: string;
    SWIPEFINDER_CREATION: string | Creation;
    SWIPEFINDER_CREATION_CARDS: string | Card[];
    SWIPEFINDER_CATEGORIES: string | Category[];
    SWIPEFINDER_CAMPAIGN_VERIFY_CONSENT: boolean;
    SWIPEFINDER_SHOW_TOUCH_STATS: boolean;
    SWIPEFINDER_DISABLE_AUTO_UNMUTE: boolean;
    // Zmieniamy indeksowaną właściwość na bardziej ogólną
    [key: string]: any;
  }
}
