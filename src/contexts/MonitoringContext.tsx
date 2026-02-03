import React, { createContext, useContext, useMemo, useState, useRef, useCallback, ReactNode } from 'react';
import { MonitorService } from '../services/MonitorService';
import { generateRandomString } from '../helpers/random';

interface MonitoringContextType {
  // State
  sessionId: string;
  
  // Actions
  sendImpressionEvent: (cardId: string) => void;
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
  campaignId?: string | null;
  campaignCreativeSetId?: string | null;
  creationId?: string | null;
}

interface BufferedEvent {
  campaignId: string;
  creativeSetId?: string;
  creativeId?: string;
  event: string;
  cardId?: string;
  cardViewDuration?: number;
  direction?: string;
  timestamp: number;
}

export const MonitoringProvider: React.FC<MonitoringProviderProps> = ({ 
  children, 
  monitorService,
  campaignId,
  campaignCreativeSetId,
  creationId,
}) => {
  // Generate session ID once
  const [sessionId] = useState(() => generateRandomString(16));
  
  // Track card impression start times
  const cardImpressionStartTimesRef = useRef<Record<string, number>>({});
  
  // Consent and event buffering state
  const [lastConsentState, setLastConsentState] = useState(false);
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
        campaignId: event.campaignId,
        creativeSetId: event.creativeSetId,
        creativeId: event.creativeId,
        event: event.event,
        cardId: event.cardId,
        cardViewDuration: event.cardViewDuration,
        direction: event.direction,
      });
    });
  }, [monitorService, sessionId]);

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
    campaignId: string;
    creativeSetId?: string;
    creativeId?: string;
    event: string;
    cardId?: string;
    cardViewDuration?: number;
    direction?: string;
  }) => {
    if (lastConsentState) {
      // Send directly if consent is granted
      monitorService.sendEvent({
        sessionId,
        campaignId: params.campaignId,
        creativeSetId: params.creativeSetId,
        creativeId: params.creativeId,
        event: params.event,
        cardId: params.cardId,
        cardViewDuration: params.cardViewDuration,
        direction: params.direction,
      });
    } else {
      // Buffer event if consent not yet granted
      eventBufferRef.current.push({
        ...params,
        timestamp: Date.now(),
      });
    }
  }, [monitorService, sessionId, lastConsentState]);


  /**
   * Send creative impression event
   */
  const sendCreativeImpressionEvent = useCallback(() => {
    if (campaignId) {
      sendMonitorEvent({
        campaignId,
        creativeSetId: campaignCreativeSetId || undefined,
        creativeId: creationId || undefined,
        event: 'impression',
      });
    }
  }, [campaignId, campaignCreativeSetId, creationId, sendMonitorEvent]);

  /**
   * Send impression event for a card
   */
  const sendImpressionEvent = useCallback((cardId: string) => {
    if (campaignId) {
      // Record impression start time
      cardImpressionStartTimesRef.current[cardId] = Date.now();
      sendMonitorEvent({
        campaignId,
        creativeSetId: campaignCreativeSetId || undefined,
        creativeId: creationId || undefined,
        event: 'impression',
        cardId,
      });
    }
  }, [campaignId, campaignCreativeSetId, creationId, sendMonitorEvent]);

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
    if (campaignId) {
      // Calculate impression duration
      let impressionDuration = 0;
      if (cardImpressionStartTimesRef.current[cardId]) {
        impressionDuration = (Date.now() - cardImpressionStartTimesRef.current[cardId]) / 1000;
        delete cardImpressionStartTimesRef.current[cardId];
      }

      sendMonitorEvent({
        campaignId,
        creativeSetId: campaignCreativeSetId || undefined,
        creativeId: creationId || undefined,
        event: 'swipe',
        cardId,
        direction,
        cardViewDuration: Math.round(impressionDuration),
      });
    }
  }, [campaignId, campaignCreativeSetId, creationId, sendMonitorEvent]);

  /**
   * Send click event for a card
   */
  const sendClickEvent = useCallback((cardId: string) => {
    if (campaignId) {
      sendMonitorEvent({
        campaignId,
        creativeSetId: campaignCreativeSetId || undefined,
        creativeId: creationId || undefined,
        event: 'click',
        cardId,
      });
    }
  }, [campaignId, campaignCreativeSetId, creationId, sendMonitorEvent]);

  /**
   * Send button click event
   */
  const sendButtonClickEvent = useCallback(() => {
    if (campaignId) {
      sendMonitorEvent({
        campaignId,
        creativeSetId: campaignCreativeSetId || undefined,
        creativeId: creationId || undefined,
        event: 'click',
      });
    }
  }, [campaignId, campaignCreativeSetId, creationId, sendMonitorEvent]);

  const value: MonitoringContextType = useMemo(() => ({
    sessionId,
    sendImpressionEvent,
    sendSwipeEvent,
    sendClickEvent,
    sendButtonClickEvent,
    sendCreativeImpressionEvent,
    startCardImpression,
    setConsentGranted,
  }), [
    sessionId,
    sendImpressionEvent,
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
