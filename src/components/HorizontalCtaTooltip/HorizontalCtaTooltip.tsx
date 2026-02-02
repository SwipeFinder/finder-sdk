import React, { useState, useEffect, useRef } from 'react';
import { Creation, CardTooltipSettings, Card } from '../../lib/types';
import { InteractionsEventBus, CardChangedEvent } from '../../lib/InteractionsEventBus';
import './HorizontalCtaTooltip.css';

export interface HorizontalCtaTooltipProps {
  creation?: Creation;
  interactionsEventBus?: InteractionsEventBus;
  currentCard?: Card | null;
  currentCardIndex?: number;
  tooltipText?: string;
  tooltipTextColor?: string;
  tooltipTextSize?: number;
  tooltipBackgroundColor?: string;
  tooltipKeep?: boolean;
  tooltipBottomOffset?: number;
  assetTooltips?: Record<string, CardTooltipSettings>;
  onFirstSwipe?: () => void;
  className?: string;
}

export const HorizontalCtaTooltip: React.FC<HorizontalCtaTooltipProps> = ({
  creation,
  interactionsEventBus,
  currentCard,
  currentCardIndex: externalCurrentCardIndex,
  tooltipText: externalTooltipText,
  tooltipTextColor: externalTooltipTextColor,
  tooltipTextSize: externalTooltipTextSize,
  tooltipBackgroundColor: externalTooltipBackgroundColor,
  tooltipKeep: externalTooltipKeep,
  tooltipBottomOffset: externalTooltipBottomOffset,
  assetTooltips: externalAssetTooltips,
  onFirstSwipe,
  className = '',
}) => {
  const [currentCardId, setCurrentCardId] = useState<string | null>(null);
  const [currentCardIndex, setCurrentCardIndex] = useState(externalCurrentCardIndex ?? 0);
  const [hasSwiped, setHasSwiped] = useState((externalCurrentCardIndex ?? 0) > 0);
  const cardChangedListenerRef = useRef<((event: CardChangedEvent) => void) | null>(null);
  const previousCardIndexRef = useRef(externalCurrentCardIndex ?? 0);

  // Get config from props or creation
  const tooltipText = externalTooltipText ?? creation?.tooltipText;
  const tooltipTextColor = externalTooltipTextColor ?? creation?.tooltipTextColor;
  const tooltipTextSize = externalTooltipTextSize ?? creation?.tooltipTextSize;
  const tooltipBackgroundColor = externalTooltipBackgroundColor ?? creation?.tooltipBackgroundColor;
  const tooltipKeep = externalTooltipKeep ?? creation?.tooltipKeep ?? false;
  const tooltipBottomOffset = externalTooltipBottomOffset ?? creation?.tooltipBottomOffset;
  const assetTooltips = externalAssetTooltips ?? creation?.assetTooltips ?? {};

  // Get current card config from assetTooltips
  const currentCardConfig: CardTooltipSettings | null = currentCardId
    ? (assetTooltips[currentCardId]?.enabled ? assetTooltips[currentCardId] : null)
    : null;

  // Get current tooltip text (prioritize card-specific config)
  const currentTooltipText = currentCardConfig?.text ?? tooltipText ?? null;

  // Determine if tooltip should be visible
  const isVisible =
    (currentCardIndex === 0 || tooltipKeep || (currentCardConfig?.enabled ?? false)) &&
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

  // Handle external currentCardIndex prop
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

  // Update CSS variables
  useEffect(() => {
    if (typeof document !== 'undefined') {
      const root = document.documentElement;
      const textColor = currentCardConfig?.textColor ?? tooltipTextColor;
      const textSize = currentCardConfig?.textSize ?? tooltipTextSize;
      const backgroundColor = currentCardConfig?.backgroundColor ?? tooltipBackgroundColor;
      const bottomOffset = currentCardConfig?.bottomOffset ?? tooltipBottomOffset;

      if (textColor) {
        root.style.setProperty('--cta-tooltip-text-color', textColor);
      }
      if (textSize) {
        root.style.setProperty('--cta-tooltip-font-size', `${textSize}px`);
      }
      if (backgroundColor) {
        root.style.setProperty('--cta-tooltip-background-color', backgroundColor);
      }
      if (bottomOffset !== undefined) {
        root.style.setProperty('--cta-tooltip-bottom-offset', `${bottomOffset}px`);
      }
      root.style.setProperty('--cta-tooltip-opacity', isVisible ? '1' : '0');
      root.style.setProperty('--cta-tooltip-pointer-events', isVisible ? 'auto' : 'none');
    }
  }, [
    currentCardConfig,
    tooltipTextColor,
    tooltipTextSize,
    tooltipBackgroundColor,
    tooltipBottomOffset,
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
      className={`horizontal-cta-tooltip ${className}`.trim()}
      style={{
        opacity: isVisible ? 1 : 0,
        pointerEvents: isVisible ? 'auto' : 'none',
      }}
    >
      {formattedText}
    </div>
  );
};
