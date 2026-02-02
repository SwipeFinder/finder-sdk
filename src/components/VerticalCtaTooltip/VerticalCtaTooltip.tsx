import React, { useState, useEffect, useRef } from 'react';
import { CardTooltipSettings } from '../../lib/types';
import './VerticalCtaTooltip.css';

export interface VerticalCtaTooltipProps {
  /** Current card ID (optional, for per-card tooltip settings) */
  currentCardId?: string | null;
  /** Current card index */
  currentCardIndex?: number;
  /** Total number of cards */
  totalCards?: number;
  /** Tooltip text */
  tooltipText?: string;
  /** Tooltip text color */
  tooltipTextColor?: string;
  /** Tooltip text size in pixels */
  tooltipTextSize?: number;
  /** Tooltip background color */
  tooltipBackgroundColor?: string;
  /** Whether tooltip should stay visible after first swipe */
  tooltipKeep?: boolean;
  /** Per-card tooltip settings (keyed by card ID) */
  assetTooltips?: Record<string, CardTooltipSettings>;
  /** Button container element ID */
  buttonContainerId?: string;
  /** Callback when first swipe occurs */
  onFirstSwipe?: () => void;
  /** Additional CSS class name */
  className?: string;
}

export const VerticalCtaTooltip: React.FC<VerticalCtaTooltipProps> = ({
  currentCardId: externalCurrentCardId,
  currentCardIndex: externalCurrentCardIndex = 0,
  totalCards: externalTotalCards = 10,
  tooltipText,
  tooltipTextColor,
  tooltipTextSize,
  tooltipBackgroundColor,
  tooltipKeep = false,
  assetTooltips = {},
  buttonContainerId = 'buttonsContainer',
  onFirstSwipe,
  className = '',
}) => {
  const [currentCardId, setCurrentCardId] = useState<string | null>(externalCurrentCardId ?? null);
  const [currentCardIndex, setCurrentCardIndex] = useState(externalCurrentCardIndex);
  const [totalCards, setTotalCards] = useState(externalTotalCards);
  const [hasSwiped, setHasSwiped] = useState(externalCurrentCardIndex > 0);
  const resizeObserverRef = useRef<ResizeObserver | null>(null);
  const previousCardIndexRef = useRef(externalCurrentCardIndex);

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

  // Handle external currentCardId prop
  useEffect(() => {
    if (externalCurrentCardId !== undefined) {
      setCurrentCardId(externalCurrentCardId);
    }
  }, [externalCurrentCardId]);

  // Handle external currentCardIndex prop
  useEffect(() => {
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
  }, [externalCurrentCardIndex, hasSwiped, onFirstSwipe]);

  // Handle external totalCards prop
  useEffect(() => {
    setTotalCards(externalTotalCards);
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
