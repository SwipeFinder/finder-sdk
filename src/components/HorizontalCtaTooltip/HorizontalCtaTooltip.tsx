import React from 'react';
import { useTooltipTimeout } from '../../hooks/useTooltipTimeout';
import { getTooltipBoxStyle, TooltipBoxStyle } from '../../utils/tooltipStyle';
import styles from './HorizontalCtaTooltip.module.css';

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
  /** How long the tooltip stays visible in milliseconds (0 or undefined - no limit) */
  tooltipTimeout?: number;
  /** Box styling (gradient, border, radius, padding, opacity) */
  tooltipBoxStyle?: TooltipBoxStyle;
  /** Vertical offset from the center in pixels (positive moves the tooltip up) */
  tooltipBottomOffset?: number;
  /** Per-card tooltip settings (keyed by card ID) */
  assetTooltips?: Record<string, any>;
  /** Additional CSS class name */
  className?: string;
}

export const HorizontalCtaTooltip: React.FC<HorizontalCtaTooltipProps> = ({
  currentCardId: externalCurrentCardId,
  currentCardIndex = 0,
  tooltipText,
  tooltipTextColor,
  tooltipTextSize,
  tooltipBackgroundColor,
  tooltipKeep = false,
  tooltipTimeout,
  tooltipBoxStyle,
  tooltipBottomOffset,
  assetTooltips = {},
  className = '',
}) => {
  const currentCardId = externalCurrentCardId ?? null;
  const hasSwiped = currentCardIndex > 0;

  // Get current card config from assetTooltips
  const currentCardConfig: any | null = currentCardId
    ? (assetTooltips[currentCardId]?.enabled ? assetTooltips[currentCardId] : null)
    : null;

  // Get current tooltip text (prioritize card-specific config)
  const currentTooltipText = currentCardConfig?.text ?? tooltipText ?? null;

  // Calculate dynamic styles
  const textColor = currentCardConfig?.textColor ?? tooltipTextColor;
  const textSize = currentCardConfig?.textSize ?? tooltipTextSize;
  const backgroundColor = currentCardConfig?.backgroundColor ?? tooltipBackgroundColor;
  const bottomOffset = currentCardConfig?.bottomOffset ?? tooltipBottomOffset;

  // Restart the display timer on a new card or whenever the tooltip settings change (e.g. live editing)
  const timeoutResetKey = JSON.stringify([
    currentCardIndex, currentTooltipText, textColor, textSize, backgroundColor, bottomOffset, tooltipBoxStyle, tooltipTimeout,
  ]);
  const shouldShow = (currentTooltipText ?? '').trim() !== '' && (!hasSwiped || tooltipKeep);
  const timedOut = useTooltipTimeout(tooltipTimeout, timeoutResetKey, shouldShow);
  const isVisible = shouldShow && !timedOut;

  // Don't render if no text
  if (!currentTooltipText) {
    return null;
  }

  // Format text (replace <br> with newlines)
  const formattedText = currentTooltipText.replace(/<br>/g, '\n');

  return (
    <div
      className={`${styles.horizontalCtaTooltip} ${className}`.trim()}
      style={{
        top: `calc(50% - ${bottomOffset ?? 0}px)`,
        ...getTooltipBoxStyle(backgroundColor ?? '#FFFFFF', tooltipBoxStyle).style,
        color: textColor ?? '#333333',
        fontSize: textSize ? `${textSize}px` : '12px',
        opacity: isVisible ? 1 : 0,
      }}
    >
      {formattedText}
    </div>
  );
};
