import React, { useState, useRef, useEffect } from 'react';
import { VerticalCtaTooltip } from '../VerticalCtaTooltip/VerticalCtaTooltip';
import styles from './VerticalEmojisButtons.module.css';

export interface VerticalEmojisButton {
  id: string;
  action: 'like' | 'dislike' | 'maybe' | 'seen';
  label: string;
  icon: string;
  altText: string;
}

export interface VerticalEmojisButtonsProps {
  buttons: VerticalEmojisButton[];
  /** Tooltip text */
  tooltipText?: string;
  /** Tooltip text color */
  tooltipTextColor?: string;
  /** Tooltip text size */
  tooltipTextSize?: number;
  /** Tooltip background color */
  tooltipBackgroundColor?: string;
  /** Whether tooltip should stay visible after first swipe */
  tooltipKeep?: boolean;
  /** Vertical position from top in pixels */
  verticalPosition?: number;
  /** Horizontal position from right in pixels */
  horizontalPosition?: number;
  /** Additional CSS class for buttons */
  buttonClass?: string;
  /** Additional CSS class for container */
  containerClass?: string;
  /** Additional CSS class for labels */
  labelClass?: string;
  /** Callback when a button is clicked */
  onButtonClick?: (action: 'like' | 'dislike' | 'maybe' | 'seen', buttonId: string) => void;
  /** Whether buttons are currently animating */
  isAnimating?: boolean;
  /** Whether the component is visible */
  visible?: boolean;
  /** Additional CSS class name */
  className?: string;
  /** Container element ID */
  id?: string;
  /** Current card index for tooltip (optional) */
  currentCardIndex?: number;
  /** Total cards count for tooltip (optional) */
  totalCards?: number;
  /** Callback when first swipe occurs (for tooltip) */
  onFirstSwipe?: () => void;
}

export const VerticalEmojisButtons: React.FC<VerticalEmojisButtonsProps> = ({
  buttons,
  tooltipText,
  tooltipTextColor,
  tooltipTextSize,
  tooltipBackgroundColor,
  tooltipKeep,
  verticalPosition,
  horizontalPosition,
  buttonClass,
  containerClass,
  labelClass,
  onButtonClick,
  isAnimating = false,
  visible = true,
  className = '',
  id = 'buttonsContainer',
  currentCardIndex,
  totalCards,
  onFirstSwipe,
}) => {
  const [animatingButtonId, setAnimatingButtonId] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const animationTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Apply positioning
  useEffect(() => {
    if (!containerRef.current) return;

    containerRef.current.style.position = 'absolute';
    if (verticalPosition !== undefined) {
      containerRef.current.style.top = `${verticalPosition}px`;
    }
    if (horizontalPosition !== undefined) {
      containerRef.current.style.right = `${horizontalPosition}px`;
    }
  }, [verticalPosition, horizontalPosition]);

  // Handle button click animation
  const handleButtonClick = (button: VerticalEmojisButton) => {
    if (isAnimating) return;

    // Set animating state
    setAnimatingButtonId(button.id);

    // Clear any existing timeout
    if (animationTimeoutRef.current) {
      clearTimeout(animationTimeoutRef.current);
    }

    // Remove animation after 300ms
    animationTimeoutRef.current = setTimeout(() => {
      setAnimatingButtonId(null);
    }, 300);

    // Call the callback
    if (onButtonClick) {
      onButtonClick(button.action, button.id);
    }
  };

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (animationTimeoutRef.current) {
        clearTimeout(animationTimeoutRef.current);
      }
    };
  }, []);

  const showTooltip = tooltipText && tooltipText.trim().length > 0;

  if (!visible) {
    return null;
  }

  return (
    <div
      ref={containerRef}
      id={id}
      className={`${styles.verticalEmojisButtons} contrast-mode ${containerClass || ''} ${className}`.trim()}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      }}
    >
      {showTooltip && (
        <VerticalCtaTooltip
          tooltipText={tooltipText}
          tooltipTextColor={tooltipTextColor}
          tooltipTextSize={tooltipTextSize}
          tooltipBackgroundColor={tooltipBackgroundColor}
          tooltipKeep={tooltipKeep}
          buttonContainerId={id}
          currentCardIndex={currentCardIndex}
          totalCards={totalCards}
          onFirstSwipe={onFirstSwipe}
        />
      )}
      {buttons.map((button) => {
        const isAnimating = animatingButtonId === button.id;
        return (
          <div key={button.id} className={styles.buttonContainer}>
            <div
              className={`${styles.button} ${button.action}-btn ${buttonClass || ''} ${styles.contrastModeButton} ${styles[`contrastMode${button.action.charAt(0).toUpperCase() + button.action.slice(1)}` as keyof typeof styles] || ''} ${
                isAnimating ? styles[`button${button.action.charAt(0).toUpperCase() + button.action.slice(1)}Animation` as keyof typeof styles] || '' : ''
              }`.trim()}
              onClick={() => handleButtonClick(button)}
              style={{
                cursor: 'pointer',
              }}
            >
              <img
                src={button.icon}
                alt={button.altText}
                className={styles.emojiIcon}
              />
            </div>
            <span
              className={`${styles.buttonLabel} ${styles.contrastModeLabel} ${labelClass || ''}`.trim()}
            >
              {button.label}
            </span>
          </div>
        );
      })}
    </div>
  );
};
