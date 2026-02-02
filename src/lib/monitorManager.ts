import { generateRandomString } from '../helpers/random';

/**
 * Klasa odpowiedzialna za monitorowanie i wysyłanie eventów
 */
export class MonitorManager {
  private SESSION_ID: string;
  private cardImpressionStartTimes: Record<string, number> = {};
  private consentCheckInterval: number | null = null;
  private lastConsentState: boolean = false;
  private eventBuffer: any[] = [];

  constructor() {
    this.SESSION_ID = generateRandomString(16);
    this.initConsentMonitoring()
  }

  initConsentMonitoring() {
    this.consentCheckInterval = window.setInterval(() => this.checkConsentAndProcessBuffer(), 1000)
    this.checkConsentAndProcessBuffer()
  }

  checkConsentAndProcessBuffer() {
    if (window.SWIPEFINDER_CAMPAIGN_VERIFY_CONSENT === false) {
      if (this.eventBuffer.length > 0) {
        this.flushEventBuffer();
      }
      this.lastConsentState = true;
      return;
    }

    const hasPurposeConsent = window.hasPurpose10Consent;
    if (hasPurposeConsent && !this.lastConsentState && this.eventBuffer.length > 0) {
      this.flushEventBuffer();
    }

    this.lastConsentState = hasPurposeConsent;
  }

  flushEventBuffer() {
    const eventBufferCopy = [...this.eventBuffer];
    this.eventBuffer = [];

    eventBufferCopy.forEach(event => {
      this.sendMonitorEventDirectly({
        campaignId: event.campaignId,
        creativeSetId: event.creativeSetId,
        creativeId: event.creativeId,
        event: event.event,
        cardId: event.cardId,
        cardViewDuration: event.cardViewDuration
      });
    });
  }

  destroy() {
    if (this.consentCheckInterval) {
      clearInterval(this.consentCheckInterval);
      this.consentCheckInterval = null;
    }
  }

  /**
   * Zwraca ID sesji
   */
  public getSessionId(): string {
    return this.SESSION_ID;
  }

  /**
   * Zwraca URL do endpointa monitorującego
   */
  private getMonitorUrl(): string {
    if (!(window as any).SWIPEFINDER_CAMPAIGN_MONITOR_URL) {
      throw new Error('SWIPEFINDER_CAMPAIGN_MONITOR_URL is not set');
    }
    return (window as any).SWIPEFINDER_CAMPAIGN_MONITOR_URL;
  }

  /**
   * Wysyła informację o wyświetleniu karty
   * @param {string} cardId - ID karty, która została wyświetlona
   */
  public sendCreativeImpressionEvent(): void {
    // Pobierz campaignId z query param lub z window.SWIPEFINDER_CAMPAIGN_ID
    const urlParams = new URLSearchParams(window.location.search);
    const campaignId = urlParams.get('campaignId') || (window as any).SWIPEFINDER_CAMPAIGN_ID;
    const campaignCreativeSetId = urlParams.get('campaignCreativeSetId') || (window as any).SWIPEFINDER_CAMPAIGN_CREATIVE_SET_ID;
    const creationId = urlParams.get('creative') || (window as any).SWIPEFINDER_CREATION_ID;

    // Jeśli campaignId jest dostępny, wyślij event
    if (campaignId) {
      this.sendMonitorEvent({
        campaignId,
        creativeSetId: campaignCreativeSetId,
        creativeId: creationId,
        event: 'impression'
      });
    }
  }

  /**
   * Wysyła informację o wyświetleniu karty
   * @param {string} cardId - ID karty, która została wyświetlona
   */
  public sendImpressionEvent(cardId: string): void {
    // Pobierz campaignId z query param lub z window.SWIPEFINDER_CAMPAIGN_ID
    const urlParams = new URLSearchParams(window.location.search);
    const campaignId = urlParams.get('campaignId') || (window as any).SWIPEFINDER_CAMPAIGN_ID;
    const campaignCreativeSetId = urlParams.get('campaignCreativeSetId') || (window as any).SWIPEFINDER_CAMPAIGN_CREATIVE_SET_ID;
    const creationId = urlParams.get('creative') || (window as any).SWIPEFINDER_CREATION_ID;

    // Jeśli campaignId jest dostępny, wyślij event
    if (campaignId) {
      // Zapisz czas rozpoczęcia wyświetlania karty
      this.cardImpressionStartTimes[cardId] = Date.now();
      this.sendMonitorEvent({
        campaignId,
        creativeSetId: campaignCreativeSetId,
        creativeId: creationId,
        event: 'impression',
        cardId: cardId
      });
    }
  }

  /**
   * Rejestruje rozpoczęcie wyświetlania karty (gdy staje się widoczna na górze stosu)
   * @param {string} cardId - ID karty, która stała się widoczna
   */
  public startCardImpression(cardId: string): void {
    // Zapisz czas rozpoczęcia wyświetlania karty
    this.cardImpressionStartTimes[cardId] = Date.now();
  }

  /**
   * Wysyła informację o przesunięciu (swipe) karty
   * @param {string} cardId - ID karty, która została przesunięta
   * @param {string} direction - Kierunek przesunięcia ('left', 'right', 'up', 'down')
   */
  public sendSwipeEvent(cardId: string, direction: string): void {
    // Pobierz campaignId z query param lub z window.SWIPEFINDER_CAMPAIGN_ID
    const urlParams = new URLSearchParams(window.location.search);
    const campaignId = urlParams.get('campaignId') || (window as any).SWIPEFINDER_CAMPAIGN_ID;
    const campaignCreativeSetId = urlParams.get('campaignCreativeSetId') || (window as any).SWIPEFINDER_CAMPAIGN_CREATIVE_SET_ID;
    const creationId = urlParams.get('creative') || (window as any).SWIPEFINDER_CREATION_ID;

    // Jeśli campaignId jest dostępny, wyślij event
    if (campaignId) {
      // Oblicz czas wyświetlania karty w sekundach
      let impressionDuration = 0;
      if (this.cardImpressionStartTimes[cardId]) {
        impressionDuration = (Date.now() - this.cardImpressionStartTimes[cardId]) / 1000;
        // Usuń wpis z mapy po wykorzystaniu
        delete this.cardImpressionStartTimes[cardId];
      }

      // Wyślij event swipe z czasem wyświetlania (zaokrąglonym do pełnych sekund)
      this.sendMonitorEvent({
        campaignId,
        creativeSetId: campaignCreativeSetId,
        creativeId: creationId,
        event: 'swipe',
        cardId,
        direction,
        cardViewDuration: Math.round(impressionDuration)
      });
    }
  }

  /**
   * Wysyła informację o kliknięciu w kartę
   * @param {string} cardId - ID karty, w którą kliknięto
   */
  public sendClickEvent(cardId: string): void {
    // Pobierz campaignId z query param lub z window.SWIPEFINDER_CAMPAIGN_ID
    const urlParams = new URLSearchParams(window.location.search);
    const campaignId = urlParams.get('campaignId') || (window as any).SWIPEFINDER_CAMPAIGN_ID;
    const campaignCreativeSetId = urlParams.get('campaignCreativeSetId') || (window as any).SWIPEFINDER_CAMPAIGN_CREATIVE_SET_ID;
    const creationId = urlParams.get('creative') || (window as any).SWIPEFINDER_CREATION_ID;

    // Jeśli campaignId jest dostępny, wyślij event
    if (campaignId) {
      this.sendMonitorEvent({
        campaignId,
        creativeSetId: campaignCreativeSetId,
        creativeId: creationId,
        event: 'click',
        cardId
      });
    }
  }

  public sendButtonClickEvent(): void {
    // Pobierz campaignId z query param lub z window.SWIPEFINDER_CAMPAIGN_ID
    const urlParams = new URLSearchParams(window.location.search);
    const campaignId = urlParams.get('campaignId') || (window as any).SWIPEFINDER_CAMPAIGN_ID;
    const campaignCreativeSetId = urlParams.get('campaignCreativeSetId') || (window as any).SWIPEFINDER_CAMPAIGN_CREATIVE_SET_ID;
    const creationId = urlParams.get('creative') || (window as any).SWIPEFINDER_CREATION_ID;

    // Jeśli campaignId jest dostępny, wyślij event
    if (campaignId) {
      this.sendMonitorEvent({
        campaignId,
        creativeSetId: campaignCreativeSetId,
        creativeId: creationId,
        event: 'click'
      });
    }
  }

  sendMonitorEvent({
    campaignId,
    creativeSetId,
    creativeId,
    event,
    cardViewDuration,
    cardId,
    direction
  }: {
    campaignId: string,
    creativeSetId: string,
    creativeId: string,
    event: string,
    object?: string,
    detail?: string,
    detail2?: string,
    cardViewDuration?: number,
    direction?: string
    cardId?: string
  }) {
    this.lastConsentState ? this.sendMonitorEventDirectly({
      campaignId,
      creativeSetId,
      creativeId,
      event,
      cardViewDuration,
      cardId,
      direction
    }) : this.eventBuffer.push({
      campaignId,
      creativeSetId,
      creativeId,
      event,
      cardViewDuration,
      cardId,
      direction,
      timestamp: Date.now()
    })
  }

  /**
   * Wysyła event monitorujący do API
   */
  public sendMonitorEventDirectly({
    campaignId,
    creativeSetId,
    creativeId,
    event,
    cardId,
    cardViewDuration,
    direction
  }: {
    campaignId: string,
    creativeSetId: string,
    creativeId: string,
    event: string,
    cardId?: string,
    cardViewDuration?: number,
    direction?: string
  }): void {    
    fetch(this.getMonitorUrl(), {
      method: 'POST',
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        campaign_id: campaignId,
        creative_set_id:creativeSetId,
        creative_id: creativeId,
        event_type: event,
        session_id: this.SESSION_ID,
        card_id: cardId,
        card_view_duration: cardViewDuration,
        swipe_direction: direction,
      })

    });
  }
}

// Eksport instancji singletona
export const monitorManager = new MonitorManager();
