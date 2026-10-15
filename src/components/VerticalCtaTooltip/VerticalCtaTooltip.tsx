import React, { useState, useEffect, useRef } from 'react';
import { useTooltipTimeout } from '../../hooks/useTooltipTimeout';
import { getTooltipBoxStyle, TooltipBoxStyle } from '../../utils/tooltipStyle';
import styles from './VerticalCtaTooltip.module.css';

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
  /** How long the tooltip stays visible in milliseconds (0 or undefined - no limit) */
  tooltipTimeout?: number;
  /** Box styling (gradient, border, radius, padding, opacity) */
  tooltipBoxStyle?: TooltipBoxStyle;
  /** Per-card tooltip settings (keyed by card ID) */
  assetTooltips?: Record<string, any>;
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
  tooltipTimeout,
  tooltipBoxStyle,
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
  const currentCardConfig: any | null = currentCardId
    ? (assetTooltips[currentCardId]?.enabled ? assetTooltips[currentCardId] : null)
    : null;

  // Get current tooltip text (prioritize card-specific config)
  const currentTooltipText = currentCardConfig?.text ?? tooltipText ?? null;

  // Determine if tooltip should be visible
  // Hide on last card, show otherwise if text exists
  const isLastCard = currentCardIndex >= totalCards;
  const shouldShow =
    !isLastCard &&
    (currentTooltipText ?? '') !== '' &&
    (!hasSwiped || tooltipKeep);
  // Restart the display timer on a new card or whenever the tooltip settings change (e.g. live editing)
  const timeoutResetKey = JSON.stringify([
    currentCardIndex,
    currentTooltipText,
    currentCardConfig?.textColor ?? tooltipTextColor,
    currentCardConfig?.textSize ?? tooltipTextSize,
    currentCardConfig?.backgroundColor ?? tooltipBackgroundColor,
    tooltipBoxStyle,
    tooltipTimeout,
  ]);
  const timedOut = useTooltipTimeout(tooltipTimeout, timeoutResetKey, shouldShow);
  const isVisible = shouldShow && !timedOut;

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
  const [buttonContainerWidth, setButtonContainerWidth] = useState(100);

  useEffect(() => {
    const buttonsContainer = document.getElementById(buttonContainerId);

    if (!buttonsContainer) {
      console.warn(`Button container with id "${buttonContainerId}" not found`);
      return;
    }

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setButtonContainerWidth(entry.contentRect.width);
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

  // Calculate dynamic styles
  const textColor = currentCardConfig?.textColor ?? tooltipTextColor;
  const textSize = currentCardConfig?.textSize ?? tooltipTextSize;
  const backgroundColor = currentCardConfig?.backgroundColor ?? tooltipBackgroundColor;

  // Don't render if no text
  if (!currentTooltipText) {
    return null;
  }

  // Format text (replace <br> with newlines)
  const formattedText = currentTooltipText.replace(/<br>/g, '\n');

  const tooltipBgColor = backgroundColor ?? '#FFFFFF';
  const box = getTooltipBoxStyle(tooltipBgColor, tooltipBoxStyle);
  const arrowRight = `calc((${buttonContainerWidth}px / 2) + 2px)`;

  return (
    <div
      className={`${styles.ctaTooltip} ${className}`.trim()}
      style={{
        fontSize: textSize ? `${textSize}px` : '12px',
        ...box.style,
        color: textColor ?? '#333333',
        opacity: isVisible ? 1 : 0,
      }}
    >
      {formattedText}
      <div
        className={styles.ctaTooltipArrow}
        style={{
          right: arrowRight,
          backgroundColor: box.arrowColor,
          ...(box.borderColor && {
            borderRight: `1px solid ${box.borderColor}`,
            borderBottom: `1px solid ${box.borderColor}`,
          }),
        }}
      />
    </div>
  );
};
