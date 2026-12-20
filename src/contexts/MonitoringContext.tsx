import React, { createContext, useContext, useMemo, useState, useRef, useCallback, ReactNode } from 'react';
import { MonitorService } from '../services/MonitorService';
import type { UsageMeter } from '../services/UsageMeter';

interface MonitoringContextType {
  // State
  sessionId: string;
  
  // Actions
  sendImpressionEvent: (cardId: string) => void;
  sendAdImpressionEvent: (adId: string) => void;
  sendSwipeEvent: (cardId: string, direction: string) => void;
  sendClickEvent: (cardId: string) => void;
  sendButtonClickEvent: () => void;
  sendCreativeImpressionEvent: () => void;
  startCardImpression: (cardId: string) => void;
  setConsentGranted: () => void;
}

const MonitoringContext = createContext<MonitoringContextType | undefined>(undefined);

interface MonitoringProviderProps {
  children: ReactNode;
  monitorService: MonitorService;
  finderId: string;
  /** If true, consent is granted by default and events are sent immediately. Defaults to true. */
  collectEvents?: boolean;
  /**
   * Counts cards and ads shown, for credit billing. Unlike the events above it doesn't
   * depend on consent: it only reports anonymous totals (see `UsageMeter`).
   */
  usageMeter?: UsageMeter | null;
  /** Session ID to send with events; shared with the data requests. Generated when omitted. */
  sessionId?: string;
}

interface BufferedEvent {
  finderId: string;
  event: string;
  cardId?: string;
  cardViewDuration?: number;
  direction?: string;
  timestamp: number;
}

export const MonitoringProvider: React.FC<MonitoringProviderProps> = ({ 
  children, 
  monitorService,
  finderId,
  collectEvents = true,
  usageMeter = null,
  sessionId: sessionIdProp,
}) => {
  // Generate session ID once (unless the caller shares one)
  const [sessionId] = useState(() => sessionIdProp ?? crypto.randomUUID());
  
  // Track card impression start times
  const cardImpressionStartTimesRef = useRef<Record<string, number>>({});
  
  // Consent and event buffering state
  const [lastConsentState, setLastConsentState] = useState(collectEvents);
  const eventBufferRef = useRef<BufferedEvent[]>([]);

  /**
   * Flush event buffer by sending all buffered events
   */
  const flushEventBuffer = useCallback(() => {
    const eventBufferCopy = [...eventBufferRef.current];
    eventBufferRef.current = [];

    eventBufferCopy.forEach(event => {
      monitorService.sendEvent({
        sessionId,
        finderId,
        event: event.event,
        cardId: event.cardId,
        cardViewDuration: event.cardViewDuration,
        direction: event.direction,
      });
    });
  }, [monitorService, sessionId, finderId]);

  /**
   * Set consent as granted and flush buffered events
   */
  const setConsentGranted = useCallback(() => {
    if (!lastConsentState && eventBufferRef.current.length > 0) {
      flushEventBuffer();
    }
    setLastConsentState(true);
  }, [lastConsentState, flushEventBuffer]);

  /**
   * Send monitoring event (with consent checking and buffering)
   */
  const sendMonitorEvent = useCallback((params: {
    event: string;
    cardId?: string;
    cardViewDuration?: number;
    direction?: string;
  }) => {
    if (lastConsentState) {
      // Send directly if consent is granted
      monitorService.sendEvent({
        sessionId,
        finderId,
        event: params.event,
        cardId: params.cardId,
        cardViewDuration: params.cardViewDuration,
        direction: params.direction,
      });
    } else {
      // Buffer event if consent not yet granted
      eventBufferRef.current.push({
        ...params,
        finderId,
        timestamp: Date.now(),
      });
    }
  }, [monitorService, sessionId, lastConsentState]);


  /**
   * Send creative impression event
   */
  const sendCreativeImpressionEvent = useCallback(() => {
    if (finderId) {
      sendMonitorEvent({
        event: 'impression',
      });
    }
  }, [finderId, sendMonitorEvent]);

  /**
   * Send impression event for a card
   */
  const sendImpressionEvent = useCallback((cardId: string) => {
    if (finderId) {
      usageMeter?.countCardView();
      // Record impression start time
      cardImpressionStartTimesRef.current[cardId] = Date.now();
      sendMonitorEvent({
        event: 'impression',
        cardId,
      });
    }
  }, [finderId, sendMonitorEvent, usageMeter]);

  /**
   * Send impression event for an ad card (shown to the user)
   */
  const sendAdImpressionEvent = useCallback((adId: string) => {
    if (finderId) {
      usageMeter?.countAdView();
      sendMonitorEvent({
        event: 'ad_impression',
        cardId: adId,
      });
    }
  }, [finderId, sendMonitorEvent, usageMeter]);

  /**
   * Start tracking card impression
   */
  const startCardImpression = useCallback((cardId: string) => {
    cardImpressionStartTimesRef.current[cardId] = Date.now();
  }, []);

  /**
   * Send swipe event for a card
   */
  const sendSwipeEvent = useCallback((cardId: string, direction: string) => {
    if (finderId) {
      // Calculate impression duration
      let impressionDuration = 0;
      if (cardImpressionStartTimesRef.current[cardId]) {
        impressionDuration = (Date.now() - cardImpressionStartTimesRef.current[cardId]) / 1000;
        delete cardImpressionStartTimesRef.current[cardId];
      }

      sendMonitorEvent({
        event: 'swipe',
        cardId,
        direction,
        cardViewDuration: Math.round(impressionDuration),
      });
    }
  }, [finderId, sendMonitorEvent]);

  /**
   * Send click event for a card
   */
  const sendClickEvent = useCallback((cardId: string) => {
    if (finderId) {
      sendMonitorEvent({
        event: 'click',
        cardId,
      });
    }
  }, [finderId, sendMonitorEvent]);

  /**
   * Send button click event
   */
  const sendButtonClickEvent = useCallback(() => {
    if (finderId) {
      sendMonitorEvent({
        event: 'click',
      });
    }
  }, [finderId, sendMonitorEvent]);

  const value: MonitoringContextType = useMemo(() => ({
    sessionId,
    sendImpressionEvent,
    sendAdImpressionEvent,
    sendSwipeEvent,
    sendClickEvent,
    sendButtonClickEvent,
    sendCreativeImpressionEvent,
    startCardImpression,
    setConsentGranted,
  }), [
    sessionId,
    sendImpressionEvent,
    sendAdImpressionEvent,
    sendSwipeEvent,
    sendClickEvent,
    sendButtonClickEvent,
    sendCreativeImpressionEvent,
    startCardImpression,
    setConsentGranted,
  ]);

  return <MonitoringContext.Provider value={value}>{children}</MonitoringContext.Provider>;
};

/**
 * Hook to access MonitoringContext
 */
export const useMonitoring = (): MonitoringContextType => {
  const context = useContext(MonitoringContext);
  if (context === undefined) {
    throw new Error('useMonitoring must be used within a MonitoringProvider');
  }
  return context;
};
