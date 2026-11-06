import React, { useState, useEffect, useRef } from 'react';
import playCardIcon from '../../assets/icons/play-cards.svg';
import styles from './HistoryButton.module.css';
import { HistoryUIConfig } from '../../types/FeedUIConfig';
import { fontFamilyStyle, fontWeightProps, textTransformStyle } from '../../utils/fonts';

export interface HistoryButtonProps {
  /** History UI configuration */
  historyUIConfig: HistoryUIConfig;
  /** Whether the button should be shown */
  show?: boolean;
  /** Callback when history button is clicked */
  onOpenHistory?: () => void;
  /** Additional CSS class name */
  className?: string;
}

export const HistoryButton: React.FC<HistoryButtonProps> = ({
  historyUIConfig,
  show = false,
  onOpenHistory,
  className = '',
}) => {
  const { enabled, buttonSize, buttonColor, tooltipText, tooltipTextSize, tooltipTextColor, tooltipBackgroundColor, tooltipTimeout, tooltipFontFamily, tooltipTextTransform, tooltipFontWeight } = historyUIConfig;
  
  const [showTooltip, setShowTooltip] = useState(false);
  const tooltipTimeoutRef = useRef<number | null>(null);

  const handleTooltipRemoval = () => {
    if (tooltipTimeoutRef.current) {
      clearTimeout(tooltipTimeoutRef.current);
    }

    tooltipTimeoutRef.current = window.setTimeout(() => {
      setShowTooltip(false);
      tooltipTimeoutRef.current = null;
    }, tooltipTimeout);
  };

  // Show tooltip when button becomes visible (show changes from false to true)
  useEffect(() => {
    if (show && enabled) {
      setShowTooltip(true);
      handleTooltipRemoval();
    } else {
      setShowTooltip(false);
      if (tooltipTimeoutRef.current) {
        clearTimeout(tooltipTimeoutRef.current);
        tooltipTimeoutRef.current = null;
      }
    }
  }, [show, enabled, tooltipTimeout]);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (tooltipTimeoutRef.current) {
        clearTimeout(tooltipTimeoutRef.current);
      }
    };
  }, []);

  const handleButtonClick = () => {
    if (onOpenHistory) {
      onOpenHistory();
    }
  };

  const getCTAText = (): string => {
    return (tooltipText ?? '').replace(/<br>/g, '\n');
  };

  // Don't render if disabled or not shown
  if (!enabled || !show) {
    return null;
  }

  // Calculate icon size (60% of button size)
  const iconSize = buttonSize * 0.6;

  return (
    <button
      className={`${styles.historyButton} ${className}`.trim()}
      onClick={handleButtonClick}
      aria-label="Open history"
      style={{
        width: `${buttonSize}px`,
        height: `${buttonSize}px`,
        backgroundColor: buttonColor,
      }}
    >
      <img 
        src={playCardIcon} 
        alt="History"
        style={{
          width: `${iconSize}px`,
          height: `${iconSize}px`,
        }}
      />
      {showTooltip && tooltipText && (
        <span 
          className={styles.tooltip}
          style={{
            fontSize: `${tooltipTextSize}px`,
            backgroundColor: tooltipBackgroundColor,
            color: tooltipTextColor,
            ...fontFamilyStyle(tooltipFontFamily),
            ...textTransformStyle(tooltipTextTransform),
          }}
          {...fontWeightProps(tooltipFontWeight)}
        >
          {getCTAText()}
          {/* Tooltip arrow */}
          <span
            className={styles.tooltipArrow}
            style={{
              backgroundColor: tooltipBackgroundColor,
            }}
          />
        </span>
      )}
    </button>
  );
};
