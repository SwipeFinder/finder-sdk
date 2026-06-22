/**
 * Lightweight animation utilities used to replace `motion`.
 *
 * Everything here is framework agnostic and based on `requestAnimationFrame`,
 * so we no longer depend on any external animation library to drive the
 * swipe interactions and their transitions.
 */

export type EasingFn = (t: number) => number;

/** Decelerating ease — fast start, gentle landing. */
export const easeOutCubic: EasingFn = (t) => 1 - Math.pow(1 - t, 3);

/** Smooth in/out used for wiggle / hint style movements. */
export const easeInOutCubic: EasingFn = (t) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

export const clamp = (value: number, min: number, max: number): number =>
  Math.min(Math.max(value, min), max);

export interface TweenOptions {
  from: number;
  to: number;
  /** Duration in milliseconds. */
  duration: number;
  easing?: EasingFn;
  onUpdate: (value: number) => void;
  onComplete?: () => void;
}

/**
 * Animates a single numeric value over time.
 * Returns a `cancel` function that stops the animation immediately.
 */
export function tween(options: TweenOptions): () => void {
  const { from, to, duration, easing = easeOutCubic, onUpdate, onComplete } = options;
  let rafId = 0;
  let cancelled = false;
  const start = performance.now();

  const frame = (now: number) => {
    if (cancelled) return;
    const elapsed = now - start;
    const progress = duration > 0 ? Math.min(elapsed / duration, 1) : 1;
    onUpdate(from + (to - from) * easing(progress));

    if (progress < 1) {
      rafId = requestAnimationFrame(frame);
    } else if (onComplete) {
      onComplete();
    }
  };

  rafId = requestAnimationFrame(frame);

  return () => {
    cancelled = true;
    if (rafId) cancelAnimationFrame(rafId);
  };
}
