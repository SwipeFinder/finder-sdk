import React, { useRef, useEffect, useState, useCallback, forwardRef, useImperativeHandle } from 'react';
import { motion, useMotionValue, animate } from 'motion/react';
import { Card } from '../../types/card';
import { ImageCard } from '../ImageCard/ImageCard';
import { VideoCard } from '../VideoCard/VideoCard';
import styles from './SwipeableCard.module.css';
import { SwipeOptionConfig } from '../../types/swipe';
import { ImageCard as ImageCardType } from '../../types/card';

export interface SwipeableCardProps {
  /** Card data to render */
  card: Card;
  /** Card index in the stack */
  cardIndex?: number;
  /** Whether the card is currently active/visible */
  isActive?: boolean;
  /** Creation configuration */
  creation?: any | null;
  /** Whether swipe animation is currently in progress */
  isAnimating?: boolean;
  /** Direction to animate the card (triggers programmatic swipe animation) */
  animateDirection?: 'left' | 'right' | 'up' | 'down' | null;
  /** Callback when card is swiped left */
  onSwipeLeft?: () => void;
  /** Callback when card is swiped right */
  onSwipeRight?: () => void;
  /** Callback when card is swiped up */
  onSwipeUp?: () => void;
  /** Callback when card is swiped down */
  onSwipeDown?: () => void;
  /** Whether video is muted (for video cards) */
  isMuted?: boolean;
  /** Video volume (0-1, for video cards) */
  volume?: number;
  /** Callback when video is ready (for preloading) */
  onVideoReady?: (videoElement: HTMLVideoElement | null, cardId?: string) => void;
  /** Callback when video should start playing (when card becomes active) */
  onPlayRequested?: (videoElement: HTMLVideoElement | null, cardId?: string) => void;
  /** Callback when image is ready */
  onImageReady?: (imageElement: HTMLImageElement | null, cardId?: string) => void;
  /** Whether the card should start loading */
  ready?: boolean;
  /** Additional CSS class name */
  className?: string;
  /** Z-index for the card */
  zIndex?: number;
}

// Swipe configuration constants
const SWIPE_CONFIG = {
  THRESHOLD: 100,
  HEADLINE_OPACITY: 1,
  MIN_OPACITY: 0.35,
  OUT_OPACITY: 0.25,
  OUT_DURATION: 0.35,
  ANIMATION_DURATION: 600,
  TRANSFORMATIONS: {
    left: 'translate3d(-125%, 0, 0)',
    right: 'translate3d(125%, 0, 0)',
    up: 'translate3d(0, -125%, 0)',
    down: 'translate3d(0, 125%, 0)',
  },
};

const calculateSwipeOpacity = (distance: number): number => {
  const progress = Math.min(distance / (SWIPE_CONFIG.THRESHOLD * 4), 1);
  return 1 - progress * (1 - SWIPE_CONFIG.MIN_OPACITY);
};

const getSwipeDirection = (deltaX: number, deltaY: number, capitalize = false): string => {
  const direction = Math.abs(deltaX) > Math.abs(deltaY)
    ? deltaX > 0 ? 'right' : 'left'
    : deltaY > 0 ? 'down' : 'up';
  return capitalize ? direction.charAt(0).toUpperCase() + direction.slice(1) : direction;
};

/**
 * SwipeableCard - Pure React component that renders a card with swipe functionality
 * Based on showfinder project implementation using motion/react
 */
export const SwipeableCard = forwardRef<any, SwipeableCardProps>(({
  card,
  cardIndex = 0,
  isActive = false,
  creation,
  isAnimating = false,
  animateDirection,
  onSwipeLeft,
  onSwipeRight,
  onSwipeUp,
  onSwipeDown,
  isMuted = true,
  volume = 0.5,
  onVideoReady,
  onPlayRequested,
  onImageReady,
  ready = true,
  className = '',
  zIndex,
}, ref) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const xMV = useMotionValue(0);
  const yMV = useMotionValue(0);
  const opacityMV = useMotionValue(1);
  const [headlineState, setHeadlineState] = useState({ text: '', opacity: 0 });
  const lastDirectionRef = useRef<string | null>(null);
  const lastHeadlineOpacityRef = useRef(0);
  const dragAxisRef = useRef<'x' | 'y' | null>(null);

  // Get swipe options from creation or defaults
  const getSwipeOptions = useCallback((): {
    right: SwipeOptionConfig;
    left: SwipeOptionConfig;
    up: SwipeOptionConfig;
    down: SwipeOptionConfig;
  } => {
    return creation?.swipeOptions || {
      right: { enabled: true, gesture: true, label: 'RIGHT' },
      left: { enabled: true, gesture: true, label: 'LEFT' },
      up: { enabled: true, gesture: false, label: 'UP' },
      down: { enabled: true, gesture: false, label: 'DOWN' },
    };
  }, [creation]);

  // Get direction labels from creation
  const getDirectionLabels = useCallback(() => {
    const swipeOptions = getSwipeOptions();
    return {
      right: swipeOptions.right.label,
      left: swipeOptions.left.label,
      up: swipeOptions.up.label,
      down: swipeOptions.down.label,
    };
  }, [getSwipeOptions]);

  // Determine if card is video type
  const isVideoCard = card.type === 'video' && card.videoUrl;

  // Get inner gradient from creation
  const innerGradient = creation?.innerGradient || 'bottom';
  const normalizedGradient = innerGradient === 'linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.8) 100%)'
    ? 'bottom'
    : innerGradient;
  
  // Get inner gradient color from creation (extract from gradient string or use direct value)
  const getInnerGradientColor = (): string => {
    if (creation?.innerGradientColor) {
      // If it's a color value like '#000000', use it directly
      if (creation.innerGradientColor.startsWith('#')) {
        return creation.innerGradientColor;
      }
      // If it's a gradient string, try to extract the color
      const gradientMatch = creation.innerGradientColor.match(/rgba?\([^)]+\)/);
      if (gradientMatch) {
        return gradientMatch[0];
      }
      return creation.innerGradientColor;
    }
    return 'rgba(0, 0, 0, 1)';
  };
  
  const innerGradientColor = getInnerGradientColor();

  // Handle drag during swipe
  const handleDrag = useCallback((_: any, info: any) => {
    if (!isActive || isAnimating) return;

    const { offset } = info;

    // Lock axis if not locked yet
    if (!dragAxisRef.current) {
      if (Math.abs(offset.x) > 5 || Math.abs(offset.y) > 5) {
        dragAxisRef.current = Math.abs(offset.x) > Math.abs(offset.y) ? 'x' : 'y';
      }
    }

    const swipeOptions = getSwipeOptions();
    const deltaX = dragAxisRef.current === 'x' ? offset.x : 0;
    const deltaY = dragAxisRef.current === 'y' ? offset.y : 0;

    // Check if swipe direction is enabled
    const isHorizontalEnabled =
      (deltaX > 0 && swipeOptions.right.enabled && swipeOptions.right.gesture) ||
      (deltaX < 0 && swipeOptions.left.enabled && swipeOptions.left.gesture);
    const isVerticalEnabled =
      (deltaY < 0 && swipeOptions.up.enabled && swipeOptions.up.gesture) ||
      (deltaY > 0 && swipeOptions.down.enabled && swipeOptions.down.gesture);

    // Only allow drag in enabled directions
    if (dragAxisRef.current === 'x' && !isHorizontalEnabled) {
      return;
    }
    if (dragAxisRef.current === 'y' && !isVerticalEnabled) {
      return;
    }

    xMV.set(deltaX);
    yMV.set(deltaY);

    const distance = Math.sqrt(deltaX ** 2 + deltaY ** 2);
    opacityMV.set(calculateSwipeOpacity(distance));

    const direction = getSwipeDirection(deltaX, deltaY, true);
    const headlineOpacity = Math.min(
      (distance / SWIPE_CONFIG.THRESHOLD) * 3,
      SWIPE_CONFIG.HEADLINE_OPACITY
    );

    if (direction !== lastDirectionRef.current || Math.abs(headlineOpacity - lastHeadlineOpacityRef.current) > 0.05) {
      lastDirectionRef.current = direction;
      lastHeadlineOpacityRef.current = headlineOpacity;
      const directionLabels = getDirectionLabels();
      const directionText = direction === 'Left' ? directionLabels.left :
        direction === 'Right' ? directionLabels.right :
          direction === 'Up' ? directionLabels.up :
            direction === 'Down' ? directionLabels.down : '';
      setHeadlineState({
        text: directionText,
        opacity: headlineOpacity,
      });
    }
  }, [isActive, isAnimating, getSwipeOptions, getDirectionLabels, xMV, yMV, opacityMV]);

  // Handle drag end
  const handleDragEnd = useCallback((_: any, info: any) => {
    if (!isActive || isAnimating) return;

    const { offset } = info;
    const deltaX = dragAxisRef.current === 'x' ? offset.x : 0;
    const deltaY = dragAxisRef.current === 'y' ? offset.y : 0;

    dragAxisRef.current = null;

    const swipeOptions = getSwipeOptions();
    const isHorizontalEnabled =
      (deltaX > 0 && swipeOptions.right.enabled && swipeOptions.right.gesture) ||
      (deltaX < 0 && swipeOptions.left.enabled && swipeOptions.left.gesture);
    const isVerticalEnabled =
      (deltaY < 0 && swipeOptions.up.enabled && swipeOptions.up.gesture) ||
      (deltaY > 0 && swipeOptions.down.enabled && swipeOptions.down.gesture);

    if (
      (Math.abs(deltaX) > SWIPE_CONFIG.THRESHOLD && isHorizontalEnabled) ||
      (Math.abs(deltaY) > SWIPE_CONFIG.THRESHOLD && isVerticalEnabled)
    ) {
      const direction = getSwipeDirection(deltaX, deltaY);
      animate(opacityMV, SWIPE_CONFIG.OUT_OPACITY, { duration: SWIPE_CONFIG.OUT_DURATION, ease: 'easeOut' });
      requestAnimationFrame(() => {
        if (direction === 'right' && onSwipeRight) {
          onSwipeRight();
          setHeadlineState({ text: '', opacity: 0 });
        } else if (direction === 'left' && onSwipeLeft) {
          onSwipeLeft();
          setHeadlineState({ text: '', opacity: 0 });
        } else if (direction === 'up' && onSwipeUp) {
          onSwipeUp();
          setHeadlineState({ text: '', opacity: 0 });
        } else if (direction === 'down' && onSwipeDown) {
          onSwipeDown();
          setHeadlineState({ text: '', opacity: 0 });
        }
      });
    } else {
      // Spring back to original position
      animate(xMV, 0, { type: "spring", stiffness: 400, damping: 30, duration: 0.15 });
      animate(yMV, 0, { type: "spring", stiffness: 400, damping: 30, duration: 0.15 });
      animate(opacityMV, 1, { type: "spring", stiffness: 400, damping: 30, duration: 0.15 });
    }
    lastDirectionRef.current = null;
    lastHeadlineOpacityRef.current = 0;
  }, [isActive, isAnimating, getSwipeOptions, onSwipeLeft, onSwipeRight, onSwipeUp, onSwipeDown, xMV, yMV, opacityMV]);

  // Track previous animateDirection to prevent re-triggering
  const previousAnimateDirectionRef = useRef<typeof animateDirection>(null);

  // Handle programmatic animation (from button clicks)
  useEffect(() => {
    // Only trigger if direction changed and card is active
    if (animateDirection && animateDirection !== previousAnimateDirectionRef.current && isActive && cardRef.current) {
      previousAnimateDirectionRef.current = animateDirection;

      // Get card dimensions
      const cardRect = cardRef.current.getBoundingClientRect();
      const cardWidth = cardRect.width;
      const cardHeight = cardRect.height;

      // Calculate target position based on direction (125% of card size, matching showfinder)
      const targetX = animateDirection === 'left' ? -cardWidth * 1.25 :
        animateDirection === 'right' ? cardWidth * 1.25 : 0;
      const targetY = animateDirection === 'up' ? -cardHeight * 1.25 :
        animateDirection === 'down' ? cardHeight * 1.25 : 0;

      // Animate motion values
      animate(xMV, targetX, { duration: SWIPE_CONFIG.ANIMATION_DURATION / 1000, ease: 'easeOut' });
      animate(yMV, targetY, { duration: SWIPE_CONFIG.ANIMATION_DURATION / 1000, ease: 'easeOut' });
      animate(opacityMV, SWIPE_CONFIG.OUT_OPACITY, { duration: SWIPE_CONFIG.OUT_DURATION, ease: 'easeOut' });
    } else if (!animateDirection && previousAnimateDirectionRef.current) {
      // Reset transform when animation direction is cleared
      previousAnimateDirectionRef.current = null;
      xMV.set(0);
      yMV.set(0);
      opacityMV.set(1);
    }
  }, [animateDirection, isActive, opacityMV, xMV, yMV]);

  // Reset position when card becomes inactive
  useEffect(() => {
    if (!isActive) {
      xMV.set(0);
      yMV.set(0);
      opacityMV.set(1);
      setHeadlineState({ text: '', opacity: 0 });
      dragAxisRef.current = null;
    }
  }, [isActive, xMV, yMV, opacityMV]);

  // Expose methods for programmatic control
  useImperativeHandle(ref, () => ({
    fadeOut: () => {
      animate(opacityMV, SWIPE_CONFIG.OUT_OPACITY, { duration: SWIPE_CONFIG.OUT_DURATION, ease: 'easeOut' });
    },
  }), [opacityMV]);

  // Get drag constraints based on enabled swipe options
  const swipeOptions = getSwipeOptions();
  const horizontalEnabled = (swipeOptions.left.enabled && swipeOptions.left.gesture) ||
    (swipeOptions.right.enabled && swipeOptions.right.gesture);
  const verticalEnabled = (swipeOptions.up.enabled && swipeOptions.up.gesture) ||
    (swipeOptions.down.enabled && swipeOptions.down.gesture);

  return (
    <motion.div
      ref={cardRef}
      drag={isActive && !isAnimating && (horizontalEnabled || verticalEnabled)}
      dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
      dragElastic={1}
      dragPropagation={false}
      onDrag={handleDrag}
      onDragEnd={handleDragEnd}
      className={`${styles.swipeableCard} ${className}`.trim()}
      style={{
        x: xMV,
        y: yMV,
        opacity: opacityMV,
        zIndex: zIndex,
        cursor: isActive && !isAnimating && (horizontalEnabled || verticalEnabled) ? 'grab' : 'default',
      }}
      whileDrag={{ cursor: 'grabbing' }}
    >
      {isVideoCard ? (
        <VideoCard
          card={card}
          cardIndex={cardIndex}
          isActive={isActive}
          isMuted={isMuted}
          volume={volume}
          onVideoReady={(videoElement) => {
            if (onVideoReady) {
              onVideoReady(videoElement, card.id);
            }
          }}
          onPlayRequested={(videoElement) => {
            if (onPlayRequested) {
              onPlayRequested(videoElement, card.id);
            }
          }}
          ready={ready}
          innerGradient={normalizedGradient as 'none' | 'top' | 'bottom' | 'top-and-bottom'}
          innerGradientColor={innerGradientColor}
          cardTitleSize={creation?.cardTitleSize}
          cardTitlePosition={creation?.cardTitlePosition}
        />
      ) : (
        <ImageCard
          card={card as ImageCardType}
          onImageReady={(imageElement) => {
            if (onImageReady) {
              onImageReady(imageElement, card.id);
            }
          }}
          ready={ready}
          innerGradient={normalizedGradient as 'none' | 'top' | 'bottom' | 'top-and-bottom'}
          innerGradientColor={innerGradientColor}
          cardTitleSize={creation?.cardTitleSize}
          cardTitlePosition={creation?.cardTitlePosition}
        />
      )}

      {/* Swipe headline */}
      <div
        className={styles.swipeHeadline}
        style={{ opacity: headlineState.opacity }}
      >
        {headlineState.text}
      </div>
    </motion.div>
  );
});

SwipeableCard.displayName = 'SwipeableCard';
