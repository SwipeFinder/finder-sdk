export class MonitorService {
  /**
   * Get monitor URL from window
   */
  private getMonitorUrl(): string {
    if (typeof window === 'undefined') {
      throw new Error('window is not available');
    }
    if (!(window as any).SWIPEFINDER_CAMPAIGN_MONITOR_URL) {
      throw new Error('SWIPEFINDER_CAMPAIGN_MONITOR_URL is not set');
    }
    return (window as any).SWIPEFINDER_CAMPAIGN_MONITOR_URL;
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
          finder_id: params.finderId,
          event_type: params.event,
          session_id: params.sessionId,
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
