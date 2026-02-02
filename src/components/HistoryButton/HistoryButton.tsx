import React, { useState, useEffect, useRef } from 'react';
import playCardIcon from '../../assets/icons/play-cards.svg';
import './HistoryButton.css';

export interface HistoryButtonProps {
  /** Whether local history is enabled */
  enabled?: boolean;
  /** Whether the button should be shown */
  show?: boolean;
  /** Button size in pixels */
  buttonSize?: number;
  /** Button color */
  buttonColor?: string;
  /** Button position from top in pixels */
  buttonPosition?: number;
  /** Tooltip text */
  tooltipText?: string;
  /** Tooltip text size in pixels */
  tooltipTextSize?: number;
  /** Tooltip text color */
  tooltipTextColor?: string;
  /** Tooltip background color */
  tooltipBackgroundColor?: string;
  /** Tooltip timeout in milliseconds */
  tooltipTimeout?: number;
  /** Callback when history button is clicked */
  onOpenHistory?: () => void;
  /** Additional CSS class name */
  className?: string;
}

export const HistoryButton: React.FC<HistoryButtonProps> = ({
  enabled = true,
  show = false,
  buttonSize = 40,
  buttonColor = '#415c77',
  buttonPosition = 20,
  tooltipText,
  tooltipTextSize = 12,
  tooltipTextColor = '#000000',
  tooltipBackgroundColor = '#FFFFFF',
  tooltipTimeout = 3000,
  onOpenHistory,
  className = '',
}) => {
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

  // Update CSS variables when props change
  useEffect(() => {
    if (typeof document !== 'undefined') {
      const root = document.documentElement;
      root.style.setProperty('--local-history-button-size', `${buttonSize}px`);
      root.style.setProperty('--local-history-button-color', buttonColor);
      root.style.setProperty('--local-history-button-position', `${buttonPosition}px`);
      root.style.setProperty('--local-history-button-tooltip-text-size', `${tooltipTextSize}px`);
      root.style.setProperty('--local-history-button-tooltip-text-color', tooltipTextColor);
      root.style.setProperty('--local-history-button-tooltip-background-color', tooltipBackgroundColor);
    }
  }, [buttonSize, buttonColor, buttonPosition, tooltipTextSize, tooltipTextColor, tooltipBackgroundColor]);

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

  return (
    <button
      className={`history-button ${className}`.trim()}
      onClick={handleButtonClick}
      aria-label="Open history"
    >
      <img src={playCardIcon} alt="History" />
      {showTooltip && tooltipText && (
        <span className="history-button-tooltip">{getCTAText()}</span>
      )}
    </button>
  );
};
