import React, { useState, useEffect } from 'react';
import { motion, useAnimationControls } from 'motion/react';
import { HorizontalCtaTooltip } from '../HorizontalCtaTooltip/HorizontalCtaTooltip';
import styles from './SideArrowsButtons.module.css';

export interface SideArrowsButton {
  id: string;
  action: 'like' | 'dislike' | 'maybe' | 'seen';
  label: string;
  icon: string;
  altText: string;
  enabled: boolean;
}

export interface SideArrowsButtonsProps {
  buttons: SideArrowsButton[];
  /** CTA tooltip text (shown in demo mode) */
  ctaText?: string;
  /** Whether to show tooltip in demo mode */
  isDemoMode?: boolean;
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
  /** Current card index for tooltip (optional) */
  currentCardIndex?: number;
  /** Callback when first swipe occurs (for tooltip) */
  onFirstSwipe?: () => void;
  /** Additional CSS class for buttons */
  buttonClass?: string;
  /** Additional CSS class for container */
  containerClass?: string;
  /** Additional CSS class for labels */
  labelClass?: string;
  /** Button size in pixels */
  buttonSize?: number;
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
}

// Arrow component (same as SideEmojisButtons)
const ArrowIcon: React.FC<{ direction: 'left' | 'right' | 'up' | 'down'; size?: number }> = ({ direction, size = 32 }) => {
  const getArrowClass = () => {
    switch (direction) {
      case 'right':
        return styles.arrowRight;
      case 'left':
        return styles.arrowLeft;
      case 'up':
        return styles.arrowUp;
      case 'down':
        return styles.arrowDown;
      default:
        return styles.arrowRight;
    }
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={getArrowClass()}
    >
      <path d="M5 12h14M12 5l7 7-7 7" />
    </svg>
  );
};

const ArrowButton: React.FC<{
  button: SideArrowsButton;
  position: 'left' | 'right' | 'top' | 'bottom';
  onButtonClick?: (action: 'like' | 'dislike' | 'maybe' | 'seen', buttonId: string) => void;
  isAnimating?: boolean;
  buttonClass?: string;
  labelClass?: string;
  currentAnimation?: number;
  buttonSize?: number;
}> = ({ button, position, onButtonClick, isAnimating, buttonClass, labelClass, currentAnimation = 0, buttonSize = 80 }) => {
  const controls = useAnimationControls();

  // Get arrow direction based on action
  const getArrowDirection = (): 'left' | 'right' | 'up' | 'down' => {
    switch (button.action) {
      case 'like':
        return 'right';
      case 'dislike':
        return 'left';
      case 'maybe':
        return 'up';
      case 'seen':
        return 'down';
      default:
        return 'right';
    }
  };

  const arrowDirection = getArrowDirection();
  
  // Determine if this button is currently active based on animation cycle
  // 0: right, 1: left, 2: up, 3: down
  const directions = ['right', 'left', 'up', 'down'];
  const currentDirection = directions[currentAnimation];
  const isActive = currentDirection === arrowDirection;

  // Calculate icon size (40% of button size)
  const iconSize = buttonSize * 0.4;

  const handleTap = async () => {
    if (isAnimating) return;

    // Animate scale on click
    await controls.start({
      scale: 1.2,
      transition: {
        type: 'spring',
        stiffness: 400,
        damping: 17,
        duration: 0.15,
      },
    });
    await controls.start({
      scale: 1,
      transition: {
        type: 'spring',
        stiffness: 400,
        damping: 17,
        duration: 0.15,
      },
    });

    // Call the callback
    if (onButtonClick) {
      onButtonClick(button.action, button.id);
    }
  };

  const positionClass = styles[`sideButton${position.charAt(0).toUpperCase() + position.slice(1)}` as keyof typeof styles] || '';
  
  return (
    <div className={`${styles.sideButtonContainer} ${positionClass}`}>
      <motion.button
        onClick={handleTap}
        onContextMenu={(e) => e.preventDefault()}
        className={`${styles.sideButton} ${button.action}-btn ${buttonClass || ''}`.trim()}
        animate={controls}
        whileHover={{
          scale: 1.1,
          transition: { duration: 0.2 },
        }}
        style={{
          WebkitTouchCallout: 'none',
          WebkitUserSelect: 'none',
          touchAction: 'manipulation',
          cursor: 'pointer',
          pointerEvents: 'auto',
          width: `${buttonSize}px`,
          height: `${buttonSize}px`,
        }}
        aria-label={button.altText}
      >
        <div 
          className={styles.buttonContent}
          style={{
            width: `${iconSize}px`,
            height: `${iconSize}px`,
          }}
        >
          <ArrowIcon direction={arrowDirection} size={iconSize} />
        </div>
        {/* Label inside button */}
        <span className={`${styles.buttonLabel} ${labelClass || ''}`.trim()}>
          {button.label}
        </span>
      </motion.button>
    </div>
  );
};

export const SideArrowsButtons: React.FC<SideArrowsButtonsProps> = ({
  buttons,
  ctaText,
  isDemoMode = false,
  tooltipTextColor,
  tooltipTextSize,
  tooltipBackgroundColor,
  tooltipKeep,
  tooltipBottomOffset,
  currentCardIndex,
  onFirstSwipe,
  buttonClass,
  containerClass,
  labelClass,
  buttonSize = 80,
  onButtonClick,
  isAnimating = false,
  visible = true,
  className = '',
  id = 'buttonsContainer',
}) => {
  const [currentAnimation, setCurrentAnimation] = useState(0); // 0: right, 1: left, 2: up, 3: down

  // Find enabled buttons
  const likeButton = buttons.find((btn) => btn.action === 'like' && btn.enabled);
  const dislikeButton = buttons.find((btn) => btn.action === 'dislike' && btn.enabled);
  const maybeButton = buttons.find((btn) => btn.action === 'maybe' && btn.enabled);
  const seenButton = buttons.find((btn) => btn.action === 'seen' && btn.enabled);

  // Continuous animation cycle
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentAnimation((prev) => (prev + 1) % 4);
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  if (!visible) {
    return null;
  }

  // Show tooltip in demo mode
  const showTooltip = isDemoMode && ctaText && ctaText.trim().length > 0;

  return (
    <div
      id={id}
      className={`${styles.sideButtonsContainer} ${containerClass || ''} ${className}`.trim()}
    >
      <div className={styles.sideButtonsWrapper}>
        {/* Maybe button on the top */}
        {maybeButton && (
          <ArrowButton
            button={maybeButton}
            position="top"
            onButtonClick={onButtonClick}
            isAnimating={isAnimating}
            buttonClass={buttonClass}
            labelClass={labelClass}
            currentAnimation={currentAnimation}
            buttonSize={buttonSize}
          />
        )}

        {/* Dislike button on the left */}
        {dislikeButton && (
          <ArrowButton
            button={dislikeButton}
            position="left"
            onButtonClick={onButtonClick}
            isAnimating={isAnimating}
            buttonClass={buttonClass}
            labelClass={labelClass}
            currentAnimation={currentAnimation}
            buttonSize={buttonSize}
          />
        )}

        {/* CTA Tooltip in center (demo mode) */}
        {showTooltip && (
          <div
            style={{
              gridColumn: '2',
              gridRow: '2',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <HorizontalCtaTooltip
              tooltipText={ctaText}
              tooltipTextColor={tooltipTextColor}
              tooltipTextSize={tooltipTextSize}
              tooltipBackgroundColor={tooltipBackgroundColor}
              tooltipKeep={tooltipKeep}
              tooltipBottomOffset={tooltipBottomOffset}
              currentCardIndex={currentCardIndex ?? 0}
              onFirstSwipe={onFirstSwipe}
            />
          </div>
        )}

        {/* Like button on the right */}
        {likeButton && (
          <ArrowButton
            button={likeButton}
            position="right"
            onButtonClick={onButtonClick}
            isAnimating={isAnimating}
            buttonClass={buttonClass}
            labelClass={labelClass}
            currentAnimation={currentAnimation}
            buttonSize={buttonSize}
          />
        )}

        {/* Seen button on the bottom */}
        {seenButton && (
          <ArrowButton
            button={seenButton}
            position="bottom"
            onButtonClick={onButtonClick}
            isAnimating={isAnimating}
            buttonClass={buttonClass}
            labelClass={labelClass}
            currentAnimation={currentAnimation}
            buttonSize={buttonSize}
          />
        )}
      </div>
    </div>
  );
};
