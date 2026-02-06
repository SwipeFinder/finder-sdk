import React, { useState, useEffect } from 'react';
import { motion, useAnimationControls } from 'motion/react';
import styles from './SideEmojisButtons.module.css';

export interface SideEmojisButton {
  id: string;
  action: 'like' | 'dislike' | 'maybe' | 'seen';
  label: string;
  icon: string;
  altText: string;
  enabled?: boolean;
}

export interface SideEmojisButtonsProps {
  buttons: SideEmojisButton[];
  buttonClass?: string;
  containerClass?: string;
  labelClass?: string;
  /** Button size in pixels */
  buttonSize?: number;
  onButtonClick?: (action: 'like' | 'dislike' | 'maybe' | 'seen', buttonId: string) => void;
  isAnimating?: boolean;
  visible?: boolean;
  className?: string;
  id?: string;
}

// Arrow component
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

const EmojiButton: React.FC<{
  button: SideEmojisButton;
  position: 'left' | 'right' | 'top' | 'bottom';
  onButtonClick?: (action: 'like' | 'dislike' | 'maybe' | 'seen', buttonId: string) => void;
  isAnimating?: boolean;
  buttonClass?: string;
  labelClass?: string;
  currentAnimation?: number;
  showEmoji?: boolean;
  buttonSize?: number;
}> = ({ button, position, onButtonClick, isAnimating, buttonClass, labelClass, currentAnimation = 0, showEmoji = false, buttonSize = 80 }) => {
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
          {/* Arrow - shown by default, hidden when emoji is shown during active animation */}
          <div
            className={styles.arrowWrapper}
            style={{
              opacity: isActive && showEmoji ? 0 : 1,
              transition: 'opacity 0.15s ease',
            }}
          >
            <ArrowIcon direction={arrowDirection} size={iconSize} />
          </div>
          {/* Emoji - shown during active animation */}
          <div
            className={styles.emojiWrapper}
            style={{
              opacity: isActive && showEmoji ? 1 : 0,
              transition: 'opacity 0.15s ease',
            }}
          >
            <img
              src={button.icon}
              alt={button.altText}
              className={styles.emojiIcon}
              style={{
                width: `${iconSize}px`,
                height: `${iconSize}px`,
              }}
            />
          </div>
        </div>
        {/* Label inside button */}
        <span className={`${styles.buttonLabel} ${labelClass || ''}`.trim()}>
          {button.label}
        </span>
      </motion.button>
    </div>
  );
};

export const SideEmojisButtons: React.FC<SideEmojisButtonsProps> = ({
  buttons,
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
  const [showEmoji, setShowEmoji] = useState(false);

  // Find enabled buttons
  const likeButton = buttons.find((btn) => btn.action === 'like' && (btn.enabled !== false));
  const dislikeButton = buttons.find((btn) => btn.action === 'dislike' && (btn.enabled !== false));
  const maybeButton = buttons.find((btn) => btn.action === 'maybe' && (btn.enabled !== false));
  const seenButton = buttons.find((btn) => btn.action === 'seen' && (btn.enabled !== false));

  // Continuous animation cycle
  useEffect(() => {
    const directions = ['right', 'left', 'up', 'down'];
    const currentDirection = directions[currentAnimation];
    
    // Start animation with arrow
    setShowEmoji(false);

    // Show emoji during movement (at 300ms, which is ~10% of 2s cycle)
    const emojiTimer = setTimeout(() => {
      setShowEmoji(true);
    }, 300);

    // Reset after movement
    const resetTimer = setTimeout(() => {
      setShowEmoji(false);
    }, 1500);

    return () => {
      clearTimeout(emojiTimer);
      clearTimeout(resetTimer);
    };
  }, [currentAnimation]);

  // Cycle through animations
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentAnimation((prev) => (prev + 1) % 4);
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  if (!visible) {
    return null;
  }

  return (
    <div
      id={id}
      className={`${styles.sideButtonsContainer} ${containerClass || ''} ${className}`.trim()}
    >
      <div className={styles.sideButtonsWrapper}>
        {/* Maybe button on the top */}
        {maybeButton && (
          <EmojiButton
            button={maybeButton}
            position="top"
            onButtonClick={onButtonClick}
            isAnimating={isAnimating}
            buttonClass={buttonClass}
            labelClass={labelClass}
            currentAnimation={currentAnimation}
            showEmoji={showEmoji}
            buttonSize={buttonSize}
          />
        )}

        {/* Dislike button on the left */}
        {dislikeButton && (
          <EmojiButton
            button={dislikeButton}
            position="left"
            onButtonClick={onButtonClick}
            isAnimating={isAnimating}
            buttonClass={buttonClass}
            labelClass={labelClass}
            currentAnimation={currentAnimation}
            showEmoji={showEmoji}
            buttonSize={buttonSize}
          />
        )}

        {/* Like button on the right */}
        {likeButton && (
          <EmojiButton
            button={likeButton}
            position="right"
            onButtonClick={onButtonClick}
            isAnimating={isAnimating}
            buttonClass={buttonClass}
            labelClass={labelClass}
            currentAnimation={currentAnimation}
            showEmoji={showEmoji}
            buttonSize={buttonSize}
          />
        )}

        {/* Seen button on the bottom */}
        {seenButton && (
          <EmojiButton
            button={seenButton}
            position="bottom"
            onButtonClick={onButtonClick}
            isAnimating={isAnimating}
            buttonClass={buttonClass}
            labelClass={labelClass}
            currentAnimation={currentAnimation}
            showEmoji={showEmoji}
            buttonSize={buttonSize}
          />
        )}
      </div>
    </div>
  );
};
