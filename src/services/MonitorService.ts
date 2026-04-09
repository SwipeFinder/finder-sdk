declare const __SWIPEFINDER_CAMPAIGN_MONITOR_URL__: string;

export class MonitorService {
  /**
   * Get monitor URL from window or environment variable
   */
  private getMonitorUrl(): string {
    if (typeof window !== 'undefined' && (window as any).SWIPEFINDER_CAMPAIGN_MONITOR_URL) {
      return (window as any).SWIPEFINDER_CAMPAIGN_MONITOR_URL;
    }

    if (__SWIPEFINDER_CAMPAIGN_MONITOR_URL__) {
      return __SWIPEFINDER_CAMPAIGN_MONITOR_URL__;
    }

    throw new Error('SWIPEFINDER_CAMPAIGN_MONITOR_URL is not set.');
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
