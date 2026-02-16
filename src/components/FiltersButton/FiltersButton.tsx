import React from 'react';
import styles from './FiltersButton.module.css';
import { FiltersUIConfig } from '../../types/FeedUIConfig';

export interface FiltersButtonProps {
  /** Filters UI configuration */
  filtersUIConfig: FiltersUIConfig;
  /** Callback when button is clicked */
  onClick?: () => void;
  /** Additional CSS class name */
  className?: string;
}

export const FiltersButton: React.FC<FiltersButtonProps> = ({
  filtersUIConfig,
  onClick,
  className = '',
}) => {
  const { enabled, buttonText, buttonColor, iconSize, textColor, showIcon } = filtersUIConfig;
  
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
    gap: showIcon && buttonText ? '8px' : '0',
    background: buttonColor,
    color: textColor,
  };

  const iconStyle: React.CSSProperties = {
    width: `${iconSize}px`,
    height: `${iconSize}px`,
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
          className={styles.filtersIcon}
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
