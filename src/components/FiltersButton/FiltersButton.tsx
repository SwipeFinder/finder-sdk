import React from 'react';
import styles from './FiltersButton.module.css';

export interface FiltersButtonProps {
  /** Whether filters are enabled */
  enabled?: boolean;
  /** Button text */
  buttonText?: string;
  /** Whether to show filter icon */
  showIcon?: boolean;
  /** Icon size in pixels */
  iconSize?: number;
  /** Button background color */
  buttonColor?: string;
  /** Text and icon color */
  textColor?: string;
  /** Callback when button is clicked */
  onClick?: () => void;
  /** Additional CSS class name */
  className?: string;
}

export const FiltersButton: React.FC<FiltersButtonProps> = ({
  enabled = true,
  buttonText = 'Filters',
  showIcon = true,
  iconSize = 16,
  buttonColor = '#007bff',
  textColor = 'white',
  onClick,
  className = '',
}) => {
  // Don't render if filters are disabled
  if (!enabled) {
    return null;
  }

  const handleButtonClick = () => {
    if (onClick) {
      onClick();
    }
  };

  const buttonStyle: React.CSSProperties = {
    minWidth: '80px',
    height: '40px',
    padding: '8px 16px',
    borderRadius: '20px',
    border: 'none',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: showIcon && buttonText ? '8px' : '0',
    zIndex: 1000,
    background: buttonColor,
    backgroundImage: 'linear-gradient(135deg, rgba(255, 255, 255, 0.1) 0%, rgba(0, 0, 0, 0.1) 100%)',
    outline: 'none',
    WebkitTapHighlightColor: 'transparent',
    WebkitAppearance: 'none',
    appearance: 'none',
    color: textColor,
    fontSize: '14px',
    fontWeight: 500,
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    textAlign: 'center',
    whiteSpace: 'pre-wrap',
  };

  const iconStyle: React.CSSProperties = {
    width: `${iconSize}px`,
    height: `${iconSize}px`,
    pointerEvents: 'none',
    flexShrink: 0,
    color: textColor,
  };

  return (
    <button
      className={`${styles.filtersButton} ${className}`.trim()}
      style={buttonStyle}
      onClick={handleButtonClick}
      onFocus={(e) => e.currentTarget.blur()}
      aria-label="Open filters"
    >
      {showIcon && (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width={iconSize}
          height={iconSize}
          viewBox="0 0 24 24"
          fill="none"
          stroke={textColor}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={iconStyle}
          aria-hidden="true"
        >
          <polygon points="22,3 2,3 10,12.46 10,19 14,21 14,12.46"></polygon>
        </svg>
      )}
      {buttonText && <span>{buttonText}</span>}
    </button>
  );
};
