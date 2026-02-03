import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Card, Creation, SwipeOptionConfig } from '../../lib/types';
import { ImageCard } from '../ImageCard/ImageCard';
import { VideoCard } from '../VideoCard/VideoCard';
import './SwipeableCard.css';

export interface SwipeableCardProps {
  /** Card data to render */
  card: Card;
  /** Card index in the stack */
  cardIndex?: number;
  /** Whether the card is currently active/visible */
  isActive?: boolean;
  /** Creation configuration */
  creation?: Creation | null;
  /** Whether swipe animation is currently in progress */
  isAnimating?: boolean;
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
  /** Callback when image/video is ready */
  onMediaReady?: (element: HTMLImageElement | HTMLVideoElement | null) => void;
  /** Whether the card should start loading */
  ready?: boolean;
  /** Additional CSS class name */
  className?: string;
  /** Z-index for the card */
  zIndex?: number;
}

/**
 * SwipeableCard - Pure React component that renders a card with swipe functionality
 * Merges card rendering and swipe handling from cardManager
 */
export const SwipeableCard: React.FC<SwipeableCardProps> = ({
  card,
  cardIndex = 0,
  isActive = false,
  creation,
  isAnimating = false,
  onSwipeLeft,
  onSwipeRight,
  onSwipeUp,
  onSwipeDown,
  isMuted = true,
  volume = 0.5,
  onMediaReady,
  ready = true,
  className = '',
  zIndex,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [transform, setTransform] = useState({ x: 0, y: 0, rotate: 0 });
  const [directionTextOpacity, setDirectionTextOpacity] = useState({
    right: 0,
    left: 0,
    up: 0,
    down: 0,
  });

  // Touch state
  const touchStateRef = useRef({
    startX: 0,
    startY: 0,
    currentX: 0,
    currentY: 0,
    isDragging: false,
    hasMovedSignificantly: false,
    touchMoveDirection: 'undetermined' as 'horizontal' | 'vertical' | 'undetermined',
  });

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

  // Hide all direction texts
  const hideAllDirectionTexts = useCallback(() => {
    setDirectionTextOpacity({ right: 0, left: 0, up: 0, down: 0 });
  }, []);

  // Reset card position
  const resetCardPosition = useCallback(() => {
    setTransform({ x: 0, y: 0, rotate: 0 });
    hideAllDirectionTexts();
  }, [hideAllDirectionTexts]);

  // Handle touch start (using native event listener)
  const handleTouchStart = useCallback((e: TouchEvent) => {
    if (isAnimating) return;
    e.stopPropagation();
    const touch = e.touches[0];
    touchStateRef.current = {
      startX: touch.clientX,
      startY: touch.clientY,
      currentX: touch.clientX,
      currentY: touch.clientY,
      isDragging: true,
      hasMovedSignificantly: false,
      touchMoveDirection: 'undetermined',
    };
  }, [isAnimating]);

  // Handle touch move (using native event listener)
  const handleTouchMove = useCallback((e: TouchEvent) => {
    const state = touchStateRef.current;
    if (!state.isDragging || isAnimating) return;

    state.currentX = e.touches[0].clientX;
    state.currentY = e.touches[0].clientY;
    const diffX = state.currentX - state.startX;
    const diffY = state.currentY - state.startY;

    // Determine direction on first significant movement
    if (state.touchMoveDirection === 'undetermined' && (Math.abs(diffX) > 10 || Math.abs(diffY) > 10)) {
      state.touchMoveDirection = Math.abs(diffX) > Math.abs(diffY) ? 'horizontal' : 'vertical';
    }

    const swipeOptions = getSwipeOptions();
    const isHorizontalSwipeEnabled =
      (diffX > 0 && swipeOptions.right.enabled && swipeOptions.right.gesture) ||
      (diffX < 0 && swipeOptions.left.enabled && swipeOptions.left.gesture);
    const isVerticalSwipeEnabled =
      (diffY < 0 && swipeOptions.up.enabled && swipeOptions.up.gesture) ||
      (diffY > 0 && swipeOptions.down.enabled && swipeOptions.down.gesture);

    // Prevent default only for enabled swipe directions
    let shouldPreventDefault = false;
    if (state.touchMoveDirection === 'horizontal' && isHorizontalSwipeEnabled) {
      shouldPreventDefault = true;
    } else if (state.touchMoveDirection === 'vertical' && isVerticalSwipeEnabled) {
      shouldPreventDefault = true;
    }

    if (shouldPreventDefault) {
      e.stopPropagation();
      e.preventDefault();
    }

    // Check if movement is significant
    if (Math.abs(diffX) > 20 || Math.abs(diffY) > 20) {
      state.hasMovedSignificantly = true;
    }

    // Update transform and direction text only if preventDefault was called
    if (shouldPreventDefault) {
      const isHorizontal = Math.abs(diffX) > Math.abs(diffY);
      const rightEnabled = swipeOptions.right.enabled && swipeOptions.right.gesture;
      const leftEnabled = swipeOptions.left.enabled && swipeOptions.left.gesture;
      const upEnabled = swipeOptions.up.enabled && swipeOptions.up.gesture;
      const downEnabled = swipeOptions.down.enabled && swipeOptions.down.gesture;

      hideAllDirectionTexts();

      if (isHorizontal) {
        if ((diffX > 0 && rightEnabled) || (diffX < 0 && leftEnabled)) {
          setTransform({
            x: diffX,
            y: 0,
            rotate: diffX * 0.1,
          });
          if (diffX > 10 && rightEnabled) {
            setDirectionTextOpacity(prev => ({
              ...prev,
              right: Math.min(diffX / 100, 1),
            }));
          } else if (diffX < -10 && leftEnabled) {
            setDirectionTextOpacity(prev => ({
              ...prev,
              left: Math.min(-diffX / 100, 1),
            }));
          }
        } else {
          resetCardPosition();
        }
      } else {
        if ((diffY < 0 && upEnabled) || (diffY > 0 && downEnabled)) {
          setTransform({
            x: 0,
            y: diffY,
            rotate: diffY * 0.05,
          });
          if (diffY < -10 && upEnabled) {
            setDirectionTextOpacity(prev => ({
              ...prev,
              up: Math.min(-diffY / 100, 1),
            }));
          } else if (diffY > 10 && downEnabled) {
            setDirectionTextOpacity(prev => ({
              ...prev,
              down: Math.min(diffY / 100, 1),
            }));
          }
        } else {
          resetCardPosition();
        }
      }
    }
  }, [isAnimating, getSwipeOptions, hideAllDirectionTexts, resetCardPosition]);

  // Handle touch end (using native event listener)
  const handleTouchEnd = useCallback((e: TouchEvent) => {
    const state = touchStateRef.current;
    if (!state.isDragging || isAnimating) return;
    e.stopPropagation();

    const diffX = state.currentX - state.startX;
    const diffY = state.currentY - state.startY;
    const isHorizontal = Math.abs(diffX) > Math.abs(diffY);
    const SWIPE_THRESHOLD = 100;

    // Only trigger swipe if there was significant movement in an enabled direction
    if (state.hasMovedSignificantly && state.touchMoveDirection !== 'undetermined') {
      const swipeOptions = getSwipeOptions();
      const isHorizontalSwipeEnabled =
        (diffX > 0 && swipeOptions.right.enabled && swipeOptions.right.gesture) ||
        (diffX < 0 && swipeOptions.left.enabled && swipeOptions.left.gesture);
      const isVerticalSwipeEnabled =
        (diffY < 0 && swipeOptions.up.enabled && swipeOptions.up.gesture) ||
        (diffY > 0 && swipeOptions.down.enabled && swipeOptions.down.gesture);

      if (isHorizontal && isHorizontalSwipeEnabled) {
        if (diffX > SWIPE_THRESHOLD && swipeOptions.right.enabled && swipeOptions.right.gesture) {
          onSwipeRight?.();
        } else if (diffX < -SWIPE_THRESHOLD && swipeOptions.left.enabled && swipeOptions.left.gesture) {
          onSwipeLeft?.();
        } else {
          resetCardPosition();
        }
      } else if (!isHorizontal && isVerticalSwipeEnabled) {
        if (diffY < -SWIPE_THRESHOLD && swipeOptions.up.enabled && swipeOptions.up.gesture) {
          onSwipeUp?.();
        } else if (diffY > SWIPE_THRESHOLD && swipeOptions.down.enabled && swipeOptions.down.gesture) {
          onSwipeDown?.();
        } else {
          resetCardPosition();
        }
      } else {
        resetCardPosition();
      }
    } else {
      resetCardPosition();
    }

    // Reset touch state
    state.isDragging = false;
    state.hasMovedSignificantly = false;
    state.touchMoveDirection = 'undetermined';
  }, [isAnimating, getSwipeOptions, onSwipeLeft, onSwipeRight, onSwipeUp, onSwipeDown, resetCardPosition]);

  // Set touch-action CSS and attach native event listeners
  useEffect(() => {
    const cardElement = cardRef.current;
    if (!cardElement) return;

    const swipeOptions = getSwipeOptions();
    const verticalSwipeEnabled =
      (swipeOptions.up.enabled && swipeOptions.up.gesture) ||
      (swipeOptions.down.enabled && swipeOptions.down.gesture);
    const horizontalSwipeEnabled =
      (swipeOptions.left.enabled && swipeOptions.left.gesture) ||
      (swipeOptions.right.enabled && swipeOptions.right.gesture);

    let touchActionValue = 'manipulation';
    if (verticalSwipeEnabled && horizontalSwipeEnabled) {
      touchActionValue = 'none';
    } else if (horizontalSwipeEnabled) {
      touchActionValue = 'pan-y';
    } else if (verticalSwipeEnabled) {
      touchActionValue = 'pan-x';
    }

    cardElement.style.touchAction = touchActionValue;

    // Attach native event listeners with passive: false to allow preventDefault
    cardElement.addEventListener('touchstart', handleTouchStart, { passive: false });
    cardElement.addEventListener('touchmove', handleTouchMove, { passive: false });
    cardElement.addEventListener('touchend', handleTouchEnd, { passive: false });

    return () => {
      cardElement.removeEventListener('touchstart', handleTouchStart);
      cardElement.removeEventListener('touchmove', handleTouchMove);
      cardElement.removeEventListener('touchend', handleTouchEnd);
    };
  }, [getSwipeOptions, handleTouchStart, handleTouchMove, handleTouchEnd]);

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
  const isVideoCard = card.type === 'video' && card.video;

  // Get inner gradient from creation
  const innerGradient = creation?.innerGradient || 'bottom';
  const normalizedGradient = innerGradient === 'linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.8) 100%)'
    ? 'bottom'
    : innerGradient;

  // Transform style
  const transformStyle = transform.x !== 0 || transform.y !== 0
    ? `translateX(${transform.x}px) translateY(${transform.y}px) rotate(${transform.rotate}deg)`
    : undefined;

  return (
    <div
      ref={cardRef}
      className={`swipeable-card ${className}`.trim()}
      style={{
        zIndex: zIndex,
        transform: transformStyle,
        transition: transformStyle ? 'none' : 'transform 0.5s ease, opacity 0.5s ease',
        willChange: transformStyle ? 'transform' : undefined,
        transformOrigin: '50% 50%',
      }}
    >
      {isVideoCard ? (
        <VideoCard
          card={card}
          cardIndex={cardIndex}
          isActive={isActive}
          isMuted={isMuted}
          volume={volume}
          onVideoReady={onMediaReady as (videoElement: HTMLVideoElement | null) => void}
          onPlayRequested={onMediaReady as (videoElement: HTMLVideoElement | null) => void}
          ready={ready}
          innerGradient={normalizedGradient as 'none' | 'top' | 'bottom' | 'top-and-bottom'}
          cardTitleSize={creation?.cardTitleSize}
          cardTitlePosition={creation?.cardTitlePosition}
          directionLabels={getDirectionLabels()}
        />
      ) : (
        <ImageCard
          card={card}
          onImageReady={onMediaReady as (imageElement: HTMLImageElement | null) => void}
          ready={ready}
          innerGradient={normalizedGradient as 'none' | 'top' | 'bottom' | 'top-and-bottom'}
          cardTitleSize={creation?.cardTitleSize}
          cardTitlePosition={creation?.cardTitlePosition}
          directionLabels={getDirectionLabels()}
        />
      )}

      {/* Direction texts with opacity control */}
      <div className="right-text" style={{ opacity: directionTextOpacity.right }}>
        {getDirectionLabels().right}
      </div>
      <div className="left-text" style={{ opacity: directionTextOpacity.left }}>
        {getDirectionLabels().left}
      </div>
      <div className="up-text" style={{ opacity: directionTextOpacity.up }}>
        {getDirectionLabels().up}
      </div>
      <div className="down-text" style={{ opacity: directionTextOpacity.down }}>
        {getDirectionLabels().down}
      </div>
    </div>
  );
};
