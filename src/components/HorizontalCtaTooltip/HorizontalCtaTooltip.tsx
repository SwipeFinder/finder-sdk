import React, { useState, useEffect, useRef } from 'react';
import { CardTooltipSettings } from '../../lib/types';
import './HorizontalCtaTooltip.css';

export interface HorizontalCtaTooltipProps {
  /** Current card ID (optional, for per-card tooltip settings) */
  currentCardId?: string | null;
  /** Current card index */
  currentCardIndex?: number;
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
  /** Tooltip bottom offset in pixels */
  tooltipBottomOffset?: number;
  /** Per-card tooltip settings (keyed by card ID) */
  assetTooltips?: Record<string, CardTooltipSettings>;
  /** Callback when first swipe occurs */
  onFirstSwipe?: () => void;
  /** Additional CSS class name */
  className?: string;
}

export const HorizontalCtaTooltip: React.FC<HorizontalCtaTooltipProps> = ({
  currentCardId: externalCurrentCardId,
  currentCardIndex: externalCurrentCardIndex = 0,
  tooltipText,
  tooltipTextColor,
  tooltipTextSize,
  tooltipBackgroundColor,
  tooltipKeep = false,
  tooltipBottomOffset,
  assetTooltips = {},
  onFirstSwipe,
  className = '',
}) => {
  const [currentCardId, setCurrentCardId] = useState<string | null>(externalCurrentCardId ?? null);
  const [currentCardIndex, setCurrentCardIndex] = useState(externalCurrentCardIndex);
  const [hasSwiped, setHasSwiped] = useState(externalCurrentCardIndex > 0);
  const previousCardIndexRef = useRef(externalCurrentCardIndex);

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
