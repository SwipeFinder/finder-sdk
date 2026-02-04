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
  /** Button position from bottom in % */
  buttonBottomPosition?: number;
  /** Button position from left in % */
  buttonLeftPosition?: number;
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
  buttonBottomPosition = 10,
  buttonLeftPosition = 50,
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
      className={`history-button ${className}`.trim()}
      onClick={handleButtonClick}
      aria-label="Open history"
      style={{
        width: `${buttonSize}px`,
        height: `${buttonSize}px`,
        backgroundColor: buttonColor,
        bottom: `${buttonBottomPosition}%`,
        left: `${buttonLeftPosition}%`,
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
          className="history-button-tooltip"
          style={{
            display: 'flex',
            zIndex: 110,
            fontSize: `${tooltipTextSize}px`,
            lineHeight: 1.2,
            padding: '10px 14px',
            position: 'absolute',
            top: 0,
            borderRadius: '8px',
            fontWeight: 800,
            textAlign: 'center',
            width: 'max-content',
            transition: 'opacity 0.3s ease',
            boxShadow: '0 0 16px 1px rgba(0, 0, 0, 1)',
            backgroundColor: tooltipBackgroundColor,
            color: tooltipTextColor,
            left: '50%',
            whiteSpace: 'pre-line',
            transform: 'translateX(-50%) translateY(calc(-100% - 16px - 0px))',
            animation: 'historyButtonTooltipBounce 2s infinite',
          }}
        >
          {getCTAText()}
          {/* Tooltip arrow */}
          <span
            style={{
              position: 'absolute',
              bottom: '-8px',
              left: '50%',
              width: '16px',
              height: '16px',
              backgroundColor: tooltipBackgroundColor,
              transform: 'translateX(-50%) rotate(45deg)',
              zIndex: 0,
            }}
          />
        </span>
      )}
    </button>
  );
};
