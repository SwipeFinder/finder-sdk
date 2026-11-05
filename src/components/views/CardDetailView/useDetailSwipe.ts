import React, { useCallback, useEffect, useRef, useState } from 'react';
import { SwipeDirection } from '../../../types/swipe';
import { clamp, easeOutCubic, tween } from '../../SwipeableCard/swipeAnimation';

/** Wiring that makes the detail view swipeable like the card it belongs to. */
export interface DetailSwipeHandlers {
  /** Whether a swipe gesture is currently allowed in `direction` */
  canSwipe: (direction: SwipeDirection) => boolean;
  /** Label shown while dragging towards `direction` */
  getLabel: (direction: SwipeDirection) => string;
  /** Commits the swipe (swipes the underlying card). Returns false when it could not be performed. */
  onSwipe: (direction: SwipeDirection) => boolean;
  /** Called once the detail view has flown off screen after a committed swipe */
  onSwipeComplete: () => void;
}

// Mirrors the feel of SwipeableCard's gesture
const DRAG_START_THRESHOLD = 6;
const THRESHOLD = 100;
const MAX_ROTATION = 15;
const MIN_OPACITY = 0.35;
const OUT_OPACITY = 0.25;
const FLY_OUT_DURATION = 400;
const SPRING_BACK_DURATION = 350;

interface Pose {
  x: number;
  rotate: number;
  opacity: number;
}

const REST: Pose = { x: 0, rotate: 0, opacity: 1 };

const dragOpacity = (distance: number): number =>
  1 - Math.min(distance / (THRESHOLD * 4), 1) * (1 - MIN_OPACITY);

/**
 * Horizontal swipe gesture for the full-screen card detail view. Vertical drags
 * are left to the browser so the detail content keeps scrolling normally.
 */
export function useDetailSwipe(
  elementRef: React.RefObject<HTMLElement | null>,
  handlers?: DetailSwipeHandlers,
) {
  const handlersRef = useRef(handlers);
  useEffect(() => {
    handlersRef.current = handlers;
  }, [handlers]);

  const [headline, setHeadline] = useState({ text: '', opacity: 0 });

  const poseRef = useRef<Pose>({ ...REST });
  const cancelTweenRef = useRef<(() => void) | null>(null);
  const trackingRef = useRef(false);
  const startedRef = useRef(false);
  const startPointRef = useRef({ x: 0, y: 0 });
  const swipedRef = useRef(false);
  const suppressClickRef = useRef(false);
  const detachRef = useRef<(() => void) | null>(null);

  const applyPose = useCallback(() => {
    const el = elementRef.current;
    if (!el) return;
    const { x, rotate, opacity } = poseRef.current;
    el.style.transform = x === 0 && rotate === 0 ? '' : `translate3d(${x}px, 0, 0) rotate(${rotate}deg)`;
    el.style.opacity = opacity === 1 ? '' : String(opacity);
  }, [elementRef]);

  const animateTo = useCallback((target: Pose, duration: number, onComplete?: () => void) => {
    cancelTweenRef.current?.();
    const from = { ...poseRef.current };
    cancelTweenRef.current = tween({
      from: 0,
      to: 1,
      duration,
      easing: easeOutCubic,
      onUpdate: (t) => {
        poseRef.current = {
          x: from.x + (target.x - from.x) * t,
          rotate: from.rotate + (target.rotate - from.rotate) * t,
          opacity: from.opacity + (target.opacity - from.opacity) * t,
        };
        applyPose();
      },
      onComplete: () => {
        cancelTweenRef.current = null;
        onComplete?.();
      },
    });
  }, [applyPose]);

  const setDragging = useCallback((dragging: boolean) => {
    const el = elementRef.current;
    if (el) el.style.userSelect = dragging ? 'none' : '';
  }, [elementRef]);

  const move = useCallback((clientX: number, clientY: number): boolean => {
    const dx = clientX - startPointRef.current.x;
    const dy = clientY - startPointRef.current.y;

    if (!startedRef.current) {
      if (Math.hypot(dx, dy) < DRAG_START_THRESHOLD) return false;
      if (Math.abs(dy) >= Math.abs(dx)) {
        // Vertical intent: let the content scroll and stop tracking this gesture
        detachRef.current?.();
        trackingRef.current = false;
        return false;
      }
      startedRef.current = true;
      suppressClickRef.current = true;
      setDragging(true);
      window.getSelection?.()?.removeAllRanges();
    }

    const direction: SwipeDirection = dx > 0 ? 'right' : 'left';
    const allowed = handlersRef.current?.canSwipe(direction) ?? false;
    const x = allowed ? dx : 0;
    const width = elementRef.current?.offsetWidth || 300;
    poseRef.current = {
      x,
      rotate: clamp(x / width, -1, 1) * MAX_ROTATION,
      opacity: dragOpacity(Math.abs(x)),
    };
    applyPose();

    const text = allowed && x !== 0 ? handlersRef.current?.getLabel(direction) ?? '' : '';
    const opacity = text ? Math.min((Math.abs(x) / THRESHOLD) * 3, 1) : 0;
    setHeadline((prev) =>
      prev.text === text && Math.abs(prev.opacity - opacity) <= 0.05 ? prev : { text, opacity },
    );
    return true;
  }, [applyPose, elementRef, setDragging]);

  const end = useCallback(() => {
    detachRef.current?.();
    trackingRef.current = false;
    if (!startedRef.current) return;
    startedRef.current = false;
    setDragging(false);
    setHeadline({ text: '', opacity: 0 });

    const { x } = poseRef.current;
    const direction: SwipeDirection = x > 0 ? 'right' : 'left';
    const current = handlersRef.current;
    if (Math.abs(x) > THRESHOLD && current?.canSwipe(direction) && current.onSwipe(direction)) {
      swipedRef.current = true;
      const width = elementRef.current?.offsetWidth || 300;
      const sign = direction === 'right' ? 1 : -1;
      animateTo(
        { x: sign * width * 1.25, rotate: sign * MAX_ROTATION, opacity: OUT_OPACITY },
        FLY_OUT_DURATION,
        () => handlersRef.current?.onSwipeComplete(),
      );
    } else {
      animateTo({ ...REST }, SPRING_BACK_DURATION);
    }
  }, [animateTo, elementRef, setDragging]);

  const begin = useCallback((clientX: number, clientY: number): boolean => {
    suppressClickRef.current = false;
    if (!handlersRef.current || swipedRef.current || trackingRef.current) return false;
    cancelTweenRef.current?.();
    trackingRef.current = true;
    startedRef.current = false;
    startPointRef.current = { x: clientX, y: clientY };
    return true;
  }, []);

  const onMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.button !== 0 || !begin(e.clientX, e.clientY)) return;
    const onMove = (ev: MouseEvent) => {
      move(ev.clientX, ev.clientY);
    };
    const onUp = () => end();
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    detachRef.current = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      detachRef.current = null;
    };
  }, [begin, end, move]);

  const onTouchStart = useCallback((e: React.TouchEvent) => {
    const touch = e.touches[0];
    if (!touch || e.touches.length > 1 || !begin(touch.clientX, touch.clientY)) return;
    const onMove = (ev: TouchEvent) => {
      const t = ev.touches[0];
      if (!t) return;
      if (move(t.clientX, t.clientY) && ev.cancelable) ev.preventDefault();
    };
    const onEnd = () => end();
    window.addEventListener('touchmove', onMove, { passive: false });
    window.addEventListener('touchend', onEnd);
    window.addEventListener('touchcancel', onEnd);
    detachRef.current = () => {
      window.removeEventListener('touchmove', onMove);
      window.removeEventListener('touchend', onEnd);
      window.removeEventListener('touchcancel', onEnd);
      detachRef.current = null;
    };
  }, [begin, end, move]);

  // Swallow the click that ends a drag so buttons/links under the pointer don't fire
  const onClickCapture = useCallback((e: React.MouseEvent) => {
    if (!suppressClickRef.current) return;
    suppressClickRef.current = false;
    e.preventDefault();
    e.stopPropagation();
  }, []);

  useEffect(() => () => {
    detachRef.current?.();
    cancelTweenRef.current?.();
  }, []);

  const enabled = !!handlers;
  return {
    headline,
    gestureProps: enabled ? { onMouseDown, onTouchStart, onClickCapture } : {},
  };
}
