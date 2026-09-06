declare const __SWIPEFINDER_CAMPAIGN_MONITOR_URL__: string;

/** Default URL used to send campaign monitoring events. */
export const DEFAULT_MONITOR_URL = 'https://u3w4zsnjq2.execute-api.eu-north-1.amazonaws.com/test/ad-unit-event';

export class MonitorService {
  constructor(private monitorUrl?: string) {}

  /**
   * Get monitor URL: explicit constructor value takes priority, then
   * `window.SWIPEFINDER_CAMPAIGN_MONITOR_URL`, then the build-time env
   * variable, falling back to `DEFAULT_MONITOR_URL`.
   */
  private getMonitorUrl(): string {
    if (this.monitorUrl) {
      return this.monitorUrl;
    }

    if (typeof window !== 'undefined' && (window as any).SWIPEFINDER_CAMPAIGN_MONITOR_URL) {
      return (window as any).SWIPEFINDER_CAMPAIGN_MONITOR_URL;
    }

    if (__SWIPEFINDER_CAMPAIGN_MONITOR_URL__) {
      return __SWIPEFINDER_CAMPAIGN_MONITOR_URL__;
    }

    return DEFAULT_MONITOR_URL;
  }

  /**
   * Send monitoring event to API
   */
  sendEvent(params: {
    sessionId: string;
    finderId: string;
    event: string;
    cardId?: string;
    cardViewDuration?: number;
    direction?: string;
  }): void {
    try {
      const monitorUrl = this.getMonitorUrl();
      fetch(monitorUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          session_id: params.sessionId,
          finder_id: params.finderId,
          event_type: params.event,
          card_id: params.cardId,
          card_view_duration: params.cardViewDuration,
          swipe_direction: params.direction,
        }),
      }).catch((error) => {
        console.warn('Failed to send monitor event:', error);
      });
    } catch (error) {
      console.warn('Failed to get monitor URL:', error);
    }
  }
}
