import React, { useState, useEffect, useRef } from 'react';
import { Creation, CardTooltipSettings, Card } from '../../lib/types';
import { InteractionsEventBus, CardChangedEvent } from '../../lib/InteractionsEventBus';
import './VerticalCtaTooltip.css';

export interface VerticalCtaTooltipProps {
  creation?: Creation;
  interactionsEventBus?: InteractionsEventBus;
  currentCard?: Card | null;
  currentCardIndex?: number;
  totalCards?: number;
  tooltipText?: string;
  tooltipTextColor?: string;
  tooltipTextSize?: number;
  tooltipBackgroundColor?: string;
  tooltipKeep?: boolean;
  assetTooltips?: Record<string, CardTooltipSettings>;
  buttonContainerId?: string;
  onFirstSwipe?: () => void;
  className?: string;
}

export const VerticalCtaTooltip: React.FC<VerticalCtaTooltipProps> = ({
  creation,
  interactionsEventBus,
  currentCard,
  currentCardIndex: externalCurrentCardIndex,
  totalCards: externalTotalCards,
  tooltipText: externalTooltipText,
  tooltipTextColor: externalTooltipTextColor,
  tooltipTextSize: externalTooltipTextSize,
  tooltipBackgroundColor: externalTooltipBackgroundColor,
  tooltipKeep: externalTooltipKeep,
  assetTooltips: externalAssetTooltips,
  buttonContainerId = 'buttonsContainer',
  onFirstSwipe,
  className = '',
}) => {
  const [currentCardId, setCurrentCardId] = useState<string | null>(null);
  const [currentCardIndex, setCurrentCardIndex] = useState(externalCurrentCardIndex ?? 0);
  const [totalCards, setTotalCards] = useState(externalTotalCards ?? 10);
  const [hasSwiped, setHasSwiped] = useState((externalCurrentCardIndex ?? 0) > 0);
  const cardChangedListenerRef = useRef<((event: CardChangedEvent) => void) | null>(null);
  const resizeObserverRef = useRef<ResizeObserver | null>(null);
  const previousCardIndexRef = useRef(externalCurrentCardIndex ?? 0);

  // Get config from props or creation
  const tooltipText = externalTooltipText ?? creation?.tooltipText;
  const tooltipTextColor = externalTooltipTextColor ?? creation?.tooltipTextColor;
  const tooltipTextSize = externalTooltipTextSize ?? creation?.tooltipTextSize;
  const tooltipBackgroundColor = externalTooltipBackgroundColor ?? creation?.tooltipBackgroundColor;
  const tooltipKeep = externalTooltipKeep ?? creation?.tooltipKeep ?? false;
  const assetTooltips = externalAssetTooltips ?? creation?.assetTooltips ?? {};

  // Get current card config from assetTooltips
  const currentCardConfig: CardTooltipSettings | null = currentCardId
    ? (assetTooltips[currentCardId]?.enabled ? assetTooltips[currentCardId] : null)
    : null;

  // Get current tooltip text (prioritize card-specific config)
  const currentTooltipText = currentCardConfig?.text ?? tooltipText ?? null;

  // Determine if tooltip should be visible
  // Hide on last card, show otherwise if text exists
  const isLastCard = currentCardIndex >= totalCards;
  const isVisible =
    !isLastCard &&
    (currentTooltipText ?? '') !== '' &&
    (!hasSwiped || tooltipKeep);

  // Subscribe to card changed events if event bus is provided
  useEffect(() => {
    if (!interactionsEventBus) {
      return;
    }

    const listener = (event: CardChangedEvent) => {
      setCurrentCardId(event.detail.currentCard?.id ?? null);
      setCurrentCardIndex(event.detail.currentCardIndex);
      setTotalCards(event.detail.cards.length);
      
      // Track first swipe
      if (event.detail.currentCardIndex > 0 && !hasSwiped) {
        setHasSwiped(true);
        if (onFirstSwipe) {
          onFirstSwipe();
        }
      }
    };

    cardChangedListenerRef.current = listener;
    interactionsEventBus.onCardChanged(listener);

    return () => {
      if (cardChangedListenerRef.current && interactionsEventBus) {
        interactionsEventBus.removeEventListener(
          'card-changed',
          cardChangedListenerRef.current as EventListener
        );
        cardChangedListenerRef.current = null;
      }
    };
  }, [interactionsEventBus, hasSwiped, onFirstSwipe]);

  // Handle external currentCard prop
  useEffect(() => {
    if (currentCard) {
      setCurrentCardId(currentCard.id ?? null);
    }
  }, [currentCard]);

  // Handle external currentCardIndex and totalCards props
  useEffect(() => {
    if (externalCurrentCardIndex !== undefined) {
      const previousIndex = previousCardIndexRef.current;
      previousCardIndexRef.current = externalCurrentCardIndex;
      setCurrentCardIndex(externalCurrentCardIndex);
      
      // Track first swipe (only when moving from 0 to > 0, not on initial mount)
      if (externalCurrentCardIndex > 0 && previousIndex === 0 && !hasSwiped) {
        setHasSwiped(true);
        if (onFirstSwipe) {
          onFirstSwipe();
        }
      } else if (externalCurrentCardIndex > 0 && !hasSwiped) {
        // If we're already past index 0, mark as swiped but don't call callback
        setHasSwiped(true);
      }
    }
  }, [externalCurrentCardIndex, hasSwiped, onFirstSwipe]);

  useEffect(() => {
    if (externalTotalCards !== undefined) {
      setTotalCards(externalTotalCards);
    }
  }, [externalTotalCards]);

  // Track button container width for arrow positioning
  useEffect(() => {
    const buttonsContainer = document.getElementById(buttonContainerId);

    if (!buttonsContainer) {
      console.warn(`Button container with id "${buttonContainerId}" not found`);
      return;
    }

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (typeof document !== 'undefined') {
          document.documentElement.style.setProperty(
            '--button-container-width',
            `${entry.contentRect.width}px`
          );
        }
      }
    });

    resizeObserver.observe(buttonsContainer);
    resizeObserverRef.current = resizeObserver;

    return () => {
      if (resizeObserverRef.current) {
        resizeObserverRef.current.disconnect();
        resizeObserverRef.current = null;
      }
    };
  }, [buttonContainerId]);

  // Update CSS variables
  useEffect(() => {
    if (typeof document !== 'undefined') {
      const root = document.documentElement;
      const textColor = currentCardConfig?.textColor ?? tooltipTextColor;
      const textSize = currentCardConfig?.textSize ?? tooltipTextSize;
      const backgroundColor = currentCardConfig?.backgroundColor ?? tooltipBackgroundColor;

      if (textColor) {
        root.style.setProperty('--cta-tooltip-text-color', textColor);
      }
      if (textSize) {
        root.style.setProperty('--cta-tooltip-font-size', `${textSize}px`);
      }
      if (backgroundColor) {
        root.style.setProperty('--cta-tooltip-background-color', backgroundColor);
      }
      root.style.setProperty('--cta-tooltip-opacity', isVisible ? '1' : '0');
      root.style.setProperty('--cta-tooltip-pointer-events', isVisible ? 'none' : 'none');
    }
  }, [
    currentCardConfig,
    tooltipTextColor,
    tooltipTextSize,
    tooltipBackgroundColor,
    isVisible,
  ]);

  // Don't render if no text
  if (!currentTooltipText) {
    return null;
  }

  // Format text (replace <br> with newlines)
  const formattedText = currentTooltipText.replace(/<br>/g, '\n');

  return (
    <div
      className={`cta-tooltip ${className}`.trim()}
      style={{
        opacity: isVisible ? 1 : 0,
        pointerEvents: 'none',
      }}
    >
      {formattedText}
    </div>
  );
};
