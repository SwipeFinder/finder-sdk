import React, { useRef, useEffect, useLayoutEffect, useState, useCallback, forwardRef, useImperativeHandle } from 'react';
import { Card } from '../../types/card';
import { CardWrapper } from '../CardWrapper/CardWrapper';
import { ImageWrapper } from '../CardWrapper/ImageWrapper/ImageWrapper';
import { VideoWrapper } from '../CardWrapper/VideoWrapper/VideoWrapper';
import { AdWrapper } from '../CardWrapper/AdWrapper/AdWrapper';
import { ArticleWrapper } from '../CardWrapper/ArticleWrapper/ArticleWrapper';
import styles from './SwipeableCard.module.css';
import { SwipeOptionConfig } from '../../types/swipe';
import { CardUIConfig } from '../../types/FeedUIConfig';
import { isVideoCard, isAdCard, isArticleCard } from '../../guards/cardType.guard';
import { tween, easeOutCubic, clamp } from './swipeAnimation';
import { getCardTouchAction } from './touchAction';

export interface SwipeableCardProps {
  /** Card data to render */
  card: Card;
  /** Card index in the stack */
  cardIndex?: number;
  /** Position of the card in the visible stack (0 = top/active, 1 = next, ...) */
  stackPosition?: number;
  /** Card UI configuration */
  cardUIConfig: CardUIConfig;
  /** Whether the card is currently active/visible */
  isActive?: boolean;
  /** Swipe options configuration */
  swipeOptions?: {
    right: SwipeOptionConfig;
    left: SwipeOptionConfig;
    up: SwipeOptionConfig;
    down: SwipeOptionConfig;
  };
  /** Creation configuration (deprecated, use swipeOptions instead) */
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
  /** Callback when card is clicked without drag (used for ad cards) */
  onCardClick?: () => void;
  /** Whether the default swipe buttons are shown for regular cards (buttonStyle !== 'none').
   *  Ad cards mirror this to decide whether to show their own "Rate this ad" buttons. */
  showSwipeButtons?: boolean;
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

/** Imperative handle exposed by SwipeableCard through its ref. */
export interface SwipeableCardHandle {
  fadeOut: () => void;
  /**
   * Shift the card horizontally for the swipe tutorial. Written straight to the DOM
   * (called on every animation frame), so it never re-renders the card or the feed.
   */
  setTutorialOffset: (x: number) => void;
}

type SwipeDirection = 'left' | 'right' | 'up' | 'down';

interface CardTransform {
  x: number;
  y: number;
  rotate: number;
  opacity: number;
}

// Swipe configuration constants
const SWIPE_CONFIG = {
  /** Minimum pointer travel (px) before a drag is recognised as a swipe. */
  DRAG_START_THRESHOLD: 6,
  /** Minimum distance (px) required on release to commit a swipe. */
  THRESHOLD: 100,
  /** Maximum tilt (deg) applied to a card during a horizontal swipe. */
  MAX_ROTATION: 15,
  HEADLINE_OPACITY: 1,
  MIN_OPACITY: 0.35,
  OUT_OPACITY: 0.25,
  /** Duration (ms) of the opacity fade when a swipe is committed. */
  OUT_DURATION: 350,
  /** Duration (ms) of the spring-back when a swipe is not committed. */
  SPRING_BACK_DURATION: 350,
  /** Duration (ms) of the programmatic fly-out animation (button swipes). */
  ANIMATION_DURATION: 600,
};

const NEUTRAL_TRANSFORM: CardTransform = { x: 0, y: 0, rotate: 0, opacity: 1 };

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
 * SwipeableCard - Pure React component that renders a card with swipe functionality.
 *
 * The swipe gesture handling and all transitions are implemented with a small
 * custom engine (see `swipeAnimation.ts`) instead of an external animation
 * library. It supports both pointer/touch dragging and programmatic swipes.
 */
export const SwipeableCard = forwardRef<SwipeableCardHandle, SwipeableCardProps>(({
  card,
  cardIndex = 0,
  stackPosition = 0,
  cardUIConfig,
  isActive = false,
  swipeOptions: propSwipeOptions,
  creation,
  isAnimating = false,
  animateDirection,
  onSwipeLeft,
  onSwipeRight,
  onSwipeUp,
  onSwipeDown,
  onCardClick,
  showSwipeButtons = true,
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

  // Current visual transform of the card. Mutated imperatively and written
  // straight to the DOM to avoid re-rendering on every animation frame.
  const transformRef = useRef<CardTransform>({ ...NEUTRAL_TRANSFORM });
  // Cancel handle for the currently running tween (if any).
  const cancelAnimationRef = useRef<(() => void) | null>(null);
  // Horizontal shift applied by the swipe tutorial (see `setTutorialOffset`).
  const tutorialOffsetRef = useRef(0);

  const [headlineState, setHeadlineState] = useState({ text: '', opacity: 0 });
  const lastDirectionRef = useRef<string | null>(null);
  const lastHeadlineOpacityRef = useRef(0);

  // Drag tracking
  const draggingRef = useRef(false);
  const dragStartedRef = useRef(false);
  const dragAxisRef = useRef<'x' | 'y' | null>(null);
  // Set when a touch turned out to be on an axis the card doesn't swipe on (e.g. a
  // vertical move with up/down disabled): the rest of it belongs to the page scroll.
  const gestureIgnoredRef = useRef(false);
  const dragStartPointRef = useRef({ x: 0, y: 0 });
  // Track whether the pointer moved significantly (to distinguish click from drag)
  const hadDragRef = useRef(false);

  // Get swipe options from props, creation, or defaults
  const getSwipeOptions = useCallback((): {
    right: SwipeOptionConfig;
    left: SwipeOptionConfig;
    up: SwipeOptionConfig;
    down: SwipeOptionConfig;
  } => {
    if (propSwipeOptions) {
      return propSwipeOptions;
    }
    if (creation?.swipeOptions) {
      return creation.swipeOptions;
    }
    // Default: all directions enabled with gestures
    return {
      right: { enabled: true, gesture: true, label: 'RIGHT' },
      left: { enabled: true, gesture: true, label: 'LEFT' },
      up: { enabled: true, gesture: true, label: 'UP' },
      down: { enabled: true, gesture: true, label: 'DOWN' },
    };
  }, [propSwipeOptions, creation]);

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

  // Write the current transform to the DOM.
  const applyTransform = useCallback(() => {
    const el = cardRef.current;
    if (!el) return;
    const { x, y, rotate, opacity } = transformRef.current;
    const tutorialX = tutorialOffsetRef.current;
    const translateX = x + tutorialX;
    // While the tutorial drags the card, tilt it using the exact same
    // formula as a real finger drag so the gesture looks identical (just
    // not carried all the way to a committed swipe).
    let totalRotate = rotate;
    if (tutorialX !== 0) {
      const cardWidth = el.offsetWidth || 300;
      totalRotate += clamp(tutorialX / cardWidth, -1, 1) * SWIPE_CONFIG.MAX_ROTATION;
    }
    // When the card sits at rest we deliberately leave `transform` (and `will-change:
    // transform`) unset instead of writing an identity matrix. Any non-`none` transform —
    // and `will-change: transform` too — turns the element into a containing block for
    // `position: fixed` descendants. Some third-party ad snippets (e.g. Viralize/ShowHeroes)
    // detect that and refuse to run their sticky/"VIP" mode with
    // `VIP Mode cannot be enabled: unit is inside an element with "transform" property`.
    // Since external snippets are only injected once the card is active and settled, keeping
    // the resting state transform-free lets them initialise correctly.
    const isNeutral = translateX === 0 && y === 0 && totalRotate === 0;
    if (isNeutral) {
      el.style.transform = '';
      el.style.willChange = '';
    } else {
      el.style.transform = `translate3d(${translateX}px, ${y}px, 0) rotate(${totalRotate}deg)`;
      el.style.willChange = 'transform, opacity';
    }
    el.style.opacity = String(opacity);
  }, []);

  const cancelAnimation = useCallback(() => {
    if (cancelAnimationRef.current) {
      cancelAnimationRef.current();
      cancelAnimationRef.current = null;
    }
  }, []);

  // Animate the card from its current transform to `target`.
  const animateTo = useCallback((
    target: CardTransform,
    duration: number,
    onComplete?: () => void,
  ) => {
    cancelAnimation();
    const from = { ...transformRef.current };
    cancelAnimationRef.current = tween({
      from: 0,
      to: 1,
      duration,
      easing: easeOutCubic,
      onUpdate: (t) => {
        transformRef.current = {
          x: from.x + (target.x - from.x) * t,
          y: from.y + (target.y - from.y) * t,
          rotate: from.rotate + (target.rotate - from.rotate) * t,
          opacity: from.opacity + (target.opacity - from.opacity) * t,
        };
        applyTransform();
      },
      onComplete: () => {
        cancelAnimationRef.current = null;
        onComplete?.();
      },
    });
  }, [applyTransform, cancelAnimation]);

  const setTransform = useCallback((next: CardTransform) => {
    transformRef.current = next;
    applyTransform();
  }, [applyTransform]);

  const resetTransform = useCallback(() => {
    cancelAnimation();
    setTransform({ ...NEUTRAL_TRANSFORM });
  }, [cancelAnimation, setTransform]);

  // Whether a given delta is allowed by the current swipe options.
  const isHorizontalAllowed = useCallback((deltaX: number) => {
    const o = getSwipeOptions();
    return (deltaX > 0 && o.right.enabled && o.right.gesture) ||
      (deltaX < 0 && o.left.enabled && o.left.gesture);
  }, [getSwipeOptions]);

  const isVerticalAllowed = useCallback((deltaY: number) => {
    const o = getSwipeOptions();
    return (deltaY < 0 && o.up.enabled && o.up.gesture) ||
      (deltaY > 0 && o.down.enabled && o.down.gesture);
  }, [getSwipeOptions]);

  const hasHorizontalGesture = useCallback(() => {
    const o = getSwipeOptions();
    return (o.left.enabled && o.left.gesture) || (o.right.enabled && o.right.gesture);
  }, [getSwipeOptions]);

  const hasVerticalGesture = useCallback(() => {
    const o = getSwipeOptions();
    return (o.up.enabled && o.up.gesture) || (o.down.enabled && o.down.gesture);
  }, [getSwipeOptions]);

  // Update the swipe headline (direction label + opacity) during a drag.
  const updateHeadline = useCallback((deltaX: number, deltaY: number, distance: number) => {
    if (distance < 1) return;
    const direction = getSwipeDirection(deltaX, deltaY, true);
    const headlineOpacity = Math.min(
      (distance / SWIPE_CONFIG.THRESHOLD) * 3,
      SWIPE_CONFIG.HEADLINE_OPACITY,
    );
    if (
      direction !== lastDirectionRef.current ||
      Math.abs(headlineOpacity - lastHeadlineOpacityRef.current) > 0.05
    ) {
      lastDirectionRef.current = direction;
      lastHeadlineOpacityRef.current = headlineOpacity;
      const labels = getDirectionLabels();
      const text = direction === 'Left' ? labels.left :
        direction === 'Right' ? labels.right :
          direction === 'Up' ? labels.up :
            direction === 'Down' ? labels.down : '';
      setHeadlineState({ text, opacity: headlineOpacity });
    }
  }, [getDirectionLabels]);

  // Handle a pointer move during an active drag.
  const handleDragMove = useCallback((clientX: number, clientY: number) => {
    if (gestureIgnoredRef.current) return;
    const dx = clientX - dragStartPointRef.current.x;
    const dy = clientY - dragStartPointRef.current.y;

    // Require a minimum amount of travel before the drag counts as a swipe.
    if (!dragStartedRef.current) {
      if (Math.hypot(dx, dy) < SWIPE_CONFIG.DRAG_START_THRESHOLD) return;
      dragStartedRef.current = true;
      hadDragRef.current = true;
    }

    // Lock the movement to a single axis once a direction is established.
    if (!dragAxisRef.current) {
      dragAxisRef.current = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
    }
    const axis = dragAxisRef.current;

    // A move along an axis with no enabled gestures isn't a swipe: let the page scroll
    // (no preventDefault, no card movement) for the rest of this touch.
    if (axis === 'y' ? !hasVerticalGesture() : !hasHorizontalGesture()) {
      gestureIgnoredRef.current = true;
      dragStartedRef.current = false;
      return;
    }

    let deltaX = axis === 'x' ? dx : 0;
    let deltaY = axis === 'y' ? dy : 0;

    // Block movement in directions that are not enabled.
    if (axis === 'x' && !isHorizontalAllowed(deltaX)) deltaX = 0;
    if (axis === 'y' && !isVerticalAllowed(deltaY)) deltaY = 0;

    const cardWidth = cardRef.current?.offsetWidth || 300;
    const rotate = axis === 'x'
      ? clamp(deltaX / cardWidth, -1, 1) * SWIPE_CONFIG.MAX_ROTATION
      : 0;
    const distance = Math.hypot(deltaX, deltaY);

    setTransform({
      x: deltaX,
      y: deltaY,
      rotate,
      opacity: calculateSwipeOpacity(distance),
    });

    updateHeadline(deltaX, deltaY, distance);
  }, [hasHorizontalGesture, hasVerticalGesture, isHorizontalAllowed, isVerticalAllowed, setTransform, updateHeadline]);

  const clearHeadline = useCallback(() => {
    setHeadlineState({ text: '', opacity: 0 });
    lastDirectionRef.current = null;
    lastHeadlineOpacityRef.current = 0;
  }, []);

  // Handle the end of a drag — commit the swipe or spring back.
  const handleDragEnd = useCallback(() => {
    const wasDragging = dragStartedRef.current;
    dragStartedRef.current = false;
    dragAxisRef.current = null;

    if (!wasDragging) return;

    const { x: deltaX, y: deltaY } = transformRef.current;

    const committedHorizontal =
      Math.abs(deltaX) > SWIPE_CONFIG.THRESHOLD && isHorizontalAllowed(deltaX);
    const committedVertical =
      Math.abs(deltaY) > SWIPE_CONFIG.THRESHOLD && isVerticalAllowed(deltaY);

    if (committedHorizontal || committedVertical) {
      const direction = getSwipeDirection(deltaX, deltaY) as SwipeDirection;
      // Fade out, then notify the parent which will trigger the fly-out via
      // `animateDirection` and advance to the next card.
      animateTo({ ...transformRef.current, opacity: SWIPE_CONFIG.OUT_OPACITY }, SWIPE_CONFIG.OUT_DURATION);
      requestAnimationFrame(() => {
        if (direction === 'right') onSwipeRight?.();
        else if (direction === 'left') onSwipeLeft?.();
        else if (direction === 'up') onSwipeUp?.();
        else if (direction === 'down') onSwipeDown?.();
        clearHeadline();
      });
    } else {
      // Spring back to the original position.
      animateTo({ ...NEUTRAL_TRANSFORM }, SWIPE_CONFIG.SPRING_BACK_DURATION);
      clearHeadline();
    }
  }, [animateTo, clearHeadline, isHorizontalAllowed, isVerticalAllowed, onSwipeDown, onSwipeLeft, onSwipeRight, onSwipeUp]);

  const horizontalEnabled = hasHorizontalGesture();
  const verticalEnabled = hasVerticalGesture();
  const touchAction = getCardTouchAction(horizontalEnabled, verticalEnabled);
  const dragEnabled = isActive && !isAnimating && (horizontalEnabled || verticalEnabled);

  // Pointer/touch handlers. Native window listeners are attached for the
  // duration of a drag so the gesture keeps tracking outside the card bounds.
  const handleMouseMoveRef = useRef<((e: MouseEvent) => void) | null>(null);
  const handleMouseUpRef = useRef<(() => void) | null>(null);
  const handleTouchMoveRef = useRef<((e: TouchEvent) => void) | null>(null);
  const handleTouchEndRef = useRef<(() => void) | null>(null);

  const detachWindowListeners = useCallback(() => {
    if (handleMouseMoveRef.current) window.removeEventListener('mousemove', handleMouseMoveRef.current);
    if (handleMouseUpRef.current) window.removeEventListener('mouseup', handleMouseUpRef.current);
    if (handleTouchMoveRef.current) window.removeEventListener('touchmove', handleTouchMoveRef.current);
    if (handleTouchEndRef.current) {
      window.removeEventListener('touchend', handleTouchEndRef.current);
      window.removeEventListener('touchcancel', handleTouchEndRef.current);
    }
    handleMouseMoveRef.current = null;
    handleMouseUpRef.current = null;
    handleTouchMoveRef.current = null;
    handleTouchEndRef.current = null;
  }, []);

  const beginDrag = useCallback((clientX: number, clientY: number) => {
    if (!dragEnabled || draggingRef.current) return false;
    cancelAnimation();
    draggingRef.current = true;
    dragStartedRef.current = false;
    dragAxisRef.current = null;
    gestureIgnoredRef.current = false;
    hadDragRef.current = false;
    dragStartPointRef.current = { x: clientX, y: clientY };
    return true;
  }, [cancelAnimation, dragEnabled]);

  const endDrag = useCallback(() => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    detachWindowListeners();
    handleDragEnd();
  }, [detachWindowListeners, handleDragEnd]);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.button !== 0) return;
    if (!beginDrag(e.clientX, e.clientY)) return;

    const onMove = (ev: MouseEvent) => handleDragMove(ev.clientX, ev.clientY);
    const onUp = () => endDrag();
    handleMouseMoveRef.current = onMove;
    handleMouseUpRef.current = onUp;
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  }, [beginDrag, endDrag, handleDragMove]);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    const touch = e.touches[0] || e.changedTouches[0];
    if (!touch) return;
    if (!beginDrag(touch.clientX, touch.clientY)) return;

    const onMove = (ev: TouchEvent) => {
      const t = ev.touches[0] || ev.changedTouches[0];
      if (!t) return;
      handleDragMove(t.clientX, t.clientY);
      // Only a recognised swipe stops the page from scrolling
      if (dragStartedRef.current && ev.cancelable) ev.preventDefault();
    };
    const onEnd = () => endDrag();
    handleTouchMoveRef.current = onMove;
    handleTouchEndRef.current = onEnd;
    window.addEventListener('touchmove', onMove, { passive: false });
    window.addEventListener('touchend', onEnd);
    window.addEventListener('touchcancel', onEnd);
  }, [beginDrag, endDrag, handleDragMove]);

  // Track previous animateDirection to prevent re-triggering
  const previousAnimateDirectionRef = useRef<typeof animateDirection>(null);

  // Handle programmatic animation (from button clicks)
  useEffect(() => {
    if (animateDirection && animateDirection !== previousAnimateDirectionRef.current && isActive && cardRef.current) {
      previousAnimateDirectionRef.current = animateDirection;

      const cardRect = cardRef.current.getBoundingClientRect();
      const cardWidth = cardRect.width;
      const cardHeight = cardRect.height;

      const targetX = animateDirection === 'left' ? -cardWidth * 1.25 :
        animateDirection === 'right' ? cardWidth * 1.25 : 0;
      const targetY = animateDirection === 'up' ? -cardHeight * 1.25 :
        animateDirection === 'down' ? cardHeight * 1.25 : 0;
      const targetRotate = animateDirection === 'left' ? -SWIPE_CONFIG.MAX_ROTATION :
        animateDirection === 'right' ? SWIPE_CONFIG.MAX_ROTATION : 0;

      animateTo(
        { x: targetX, y: targetY, rotate: targetRotate, opacity: SWIPE_CONFIG.OUT_OPACITY },
        SWIPE_CONFIG.ANIMATION_DURATION,
      );
    } else if (!animateDirection && previousAnimateDirectionRef.current) {
      previousAnimateDirectionRef.current = null;
      resetTransform();
    }
  }, [animateDirection, isActive, animateTo, resetTransform]);

  // Reset position when card becomes inactive
  useEffect(() => {
    if (!isActive) {
      tutorialOffsetRef.current = 0;
      resetTransform();
      clearHeadline();
      draggingRef.current = false;
      dragStartedRef.current = false;
      dragAxisRef.current = null;
      detachWindowListeners();
    }
  }, [isActive, resetTransform, clearHeadline, detachWindowListeners]);

  // Apply the initial transform on mount.
  useLayoutEffect(() => {
    applyTransform();
  }, [applyTransform]);

  // Clean up any window listeners / animations on unmount.
  useEffect(() => {
    return () => {
      detachWindowListeners();
      cancelAnimation();
    };
  }, [detachWindowListeners, cancelAnimation]);

  // Expose methods for programmatic control
  useImperativeHandle(ref, () => ({
    fadeOut: () => {
      animateTo({ ...transformRef.current, opacity: SWIPE_CONFIG.OUT_OPACITY }, SWIPE_CONFIG.OUT_DURATION);
    },
    setTutorialOffset: (x: number) => {
      if (tutorialOffsetRef.current === x) return;
      tutorialOffsetRef.current = x;
      applyTransform();
    },
  }), [animateTo, applyTransform]);

  return (
    <div
      ref={cardRef}
      onMouseDown={dragEnabled ? handleMouseDown : undefined}
      onTouchStart={dragEnabled ? handleTouchStart : undefined}
      onClick={() => {
        if (!hadDragRef.current && isActive && onCardClick) {
          onCardClick();
        }
      }}
      className={`${styles.swipeableCard} ${className}`.trim()}
      style={{
        zIndex: zIndex,
        cursor: dragEnabled ? 'grab' : 'default',
        // Read by .swipeableCard and the ad swipe shield (see touchAction.ts)
        '--sf-card-touch-action': touchAction,
      } as React.CSSProperties}
    >
      {isAdCard(card) ? (
        <AdWrapper
          card={card}
          isActive={isActive}
          onSwipeRight={onSwipeRight}
          onSwipeLeft={onSwipeLeft}
          showRatingButtons={showSwipeButtons}
        />
      ) : (
        <CardWrapper
          card={card}
          cardUIConfig={cardUIConfig}
        >
          {isVideoCard(card) ? (
            <VideoWrapper
              card={card}
              cardIndex={cardIndex}
              stackPosition={stackPosition}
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
            />
          ) : isArticleCard(card) ? (
            <ArticleWrapper
              card={card}
              onImageReady={(imageElement) => {
                if (onImageReady) {
                  onImageReady(imageElement, card.id);
                }
              }}
              ready={ready}
            />
          ) : (
            <ImageWrapper
              card={card}
              onImageReady={(imageElement) => {
                if (onImageReady) {
                  onImageReady(imageElement, card.id);
                }
              }}
              ready={ready}
            />
          )}
        </CardWrapper>
      )}

      {/* Swipe headline */}
      <div
        className={styles.swipeHeadline}
        style={{ opacity: headlineState.opacity }}
      >
        {headlineState.text}
      </div>
    </div>
  );
});
