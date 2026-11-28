/** Default URL used to send campaign monitoring events. */
export const DEFAULT_MONITOR_URL = 'https://u3w4zsnjq2.execute-api.eu-north-1.amazonaws.com/test/ad-unit-event';

export class MonitorService {
  constructor(private monitorUrl: string = DEFAULT_MONITOR_URL) {}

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
      fetch(this.monitorUrl, {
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
      console.warn('Failed to send monitor event:', error);
    }
  }
}
