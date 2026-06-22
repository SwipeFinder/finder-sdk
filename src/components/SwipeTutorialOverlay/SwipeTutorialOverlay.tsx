import React, { useEffect, useRef, useState, useCallback } from 'react';
import styles from './SwipeTutorialOverlay.module.css';
import handStartIconRaw from '../../assets/tutorial/hand-hint.svg?raw';
import handYesIconRaw from '../../assets/tutorial/hand-yes.svg?raw';
import handNoIconRaw from '../../assets/tutorial/hand-no.svg?raw';
import { TutorialUIConfig } from '../../types/FeedUIConfig';

function svgToBase64DataUri(svg: string): string {
  return `data:image/svg+xml;base64,${btoa(svg)}`;
}

const handStartIcon = svgToBase64DataUri(handStartIconRaw);
const handYesIcon = svgToBase64DataUri(handYesIconRaw);
const handNoIcon = svgToBase64DataUri(handNoIconRaw);

export interface SwipeOptions {
  right: {
    enabled: boolean;
    gesture: boolean;
    label: string;
  };
  left: {
    enabled: boolean;
    gesture: boolean;
    label: string;
  };
}

export interface SwipeTutorialOverlayProps {
  /** Swipe options */
  swipeOptions: SwipeOptions;
  /** Tutorial UI configuration */
  tutorialUiConfig: TutorialUIConfig;
  /** Callback to move the card asset (receives x offset) */
  onCardMove?: (x: number) => void;
  /** Additional CSS class name */
  className?: string;
  /** Container element ID */
  id?: string;
  /** Callback to run when animation cycle is complete */
  onAnimationCycleComplete?: () => void;
}

/**
 * Hand icon - changes based on swipe direction
 * Uses hand guide SVG image files from assets
 */
const HandIcon: React.FC<{ size?: number; src: string; alt: string; label: string, color: string, opacity: number, verticalPosition: number }> = ({ size = 80, src, alt, label, color, opacity, verticalPosition }) => {
  const handMaskStyle: React.CSSProperties = {
    opacity: opacity / 100,
    width: '100%',
    height: '100%',
    backgroundColor: color,
    WebkitMaskImage: `url("${src}")`,
    maskImage: `url("${src}")`,
    WebkitMaskRepeat: 'no-repeat',
    maskRepeat: 'no-repeat',
    WebkitMaskPosition: 'center',
    maskPosition: 'center',
    WebkitMaskSize: 'contain',
    maskSize: 'contain',
  };

  return (
    <div 
    className={styles.handWrapper}
    style={{
      width: `${size}px`,
      height: `${size}px`,
      top: `${verticalPosition}%`,
    }}>
      <div
        role="img"
        aria-label={alt}
        className={styles.handIcon}
        style={handMaskStyle}
      />
      <div className={styles.handLabelWrapper} style={{ color }}>
        <span className={styles.handLabel} style={{ color }}>{label}</span>
      </div>
    </div>
  );
};

/**
 * SwipeTutorialOverlay - Animated overlay showing swipe tutorial
 * Displays a hand with two arrows and animates to demonstrate swiping gestures
 */
export const SwipeTutorialOverlay: React.FC<SwipeTutorialOverlayProps> = ({
  swipeOptions,
  tutorialUiConfig,
  onCardMove,
  className = '',
  id = 'swipeTutorialOverlay',
  onAnimationCycleComplete,
}) => {
  const ANIMATION = {
    startDelayMs: 500,
    hint: {
      settleDurationMs: 400,
      pauseAfterMs: 500,
      wiggle: {
        enabled: true,
        distancePx: 20,
        cycles: 2,
        durationMs: 1000,
      },
    },
    swipe: {
      handDistancePx: 60,
      cardDistancePx: 100,
      durationMs: 2000,
    },
    returnToCenter: {
      durationMs: 500,
    },
    pauseBetweenSidesMs: 500,
    pauseBetweenCyclesMs: 1000,
  } as const;

  const handRef = useRef<HTMLDivElement>(null);
  const handXRef = useRef(0);
  const handAnimRef = useRef<Animation | null>(null);
  const animationRef = useRef<number | null>(null);
  const isAnimatingRef = useRef(false);
  const [currentHandIcon, setCurrentHandIcon] = useState(handStartIcon);
  const [currentHandLabel, setCurrentHandLabel] = useState('');

  // Animate the hand's horizontal position using the Web Animations API.
  // Supports a single target or an array of keyframe values (for the wiggle).
  const animateHandX = useCallback((
    target: number | number[],
    durationMs: number,
    ease: 'easeOut' | 'easeInOut',
    times?: number[],
  ): Promise<void> => {
    const el = handRef.current;
    if (!el) return Promise.resolve();

    const easing = ease === 'easeOut' ? 'ease-out' : 'ease-in-out';
    let keyframes: Keyframe[];
    let finalX: number;

    if (Array.isArray(target)) {
      keyframes = target.map((value, index) => {
        const frame: Keyframe = { transform: `translateX(${value}px)` };
        if (times && times[index] !== undefined) frame.offset = times[index];
        return frame;
      });
      finalX = target[target.length - 1];
    } else {
      keyframes = [
        { transform: `translateX(${handXRef.current}px)` },
        { transform: `translateX(${target}px)` },
      ];
      finalX = target;
    }

    if (typeof el.animate !== 'function') {
      el.style.transform = `translateX(${finalX}px)`;
      handXRef.current = finalX;
      return new Promise((resolve) => setTimeout(resolve, durationMs));
    }

    handAnimRef.current?.cancel();
    const anim = el.animate(keyframes, { duration: durationMs, easing, fill: 'forwards' });
    handAnimRef.current = anim;

    return anim.finished
      .then(() => {
        try {
          anim.commitStyles();
        } catch {
          el.style.transform = `translateX(${finalX}px)`;
        }
        anim.cancel();
        handXRef.current = finalX;
      })
      .catch(() => {
        /* animation cancelled (e.g. on unmount) */
      });
  }, []);
  // Animation sequence:
  // 1. Hand moves slightly right (hint)
  // 2. Pause
  // 3. Hand moves right (right swipe) - card moves with it
  // 4. Hand moves back to center
  // 5. Hand moves left (left swipe) - card moves with it
  // 6. Hand moves back to center
  // 7. Loop

  const animateCardTo = (distancePx: number, durationMs: number) => {
    if (!onCardMove) return Promise.resolve();

    return new Promise<void>((resolve) => {
      const startTime = Date.now();
      const animateCard = () => {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / durationMs, 1);
        const eased = 1 - Math.pow(1 - progress, 3); // easeOut cubic
        const currentX = distancePx * eased;
        onCardMove(currentX);

        if (progress < 1) {
          animationRef.current = requestAnimationFrame(animateCard);
        } else {
          resolve();
        }
      };
      animateCard();
    });
  };

  const animateCardBackToCenter = (startX: number, durationMs: number) => {
    if (!onCardMove) return Promise.resolve();

    return new Promise<void>((resolve) => {
      const startTime = Date.now();
      const animateCard = () => {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / durationMs, 1);
        const eased = 1 - Math.pow(1 - progress, 3); // easeOut cubic
        const currentX = startX * (1 - eased);
        onCardMove(currentX);

        if (progress < 1) {
          animationRef.current = requestAnimationFrame(animateCard);
        } else {
          onCardMove(0);
          resolve();
        }
      };
      animateCard();
    });
  };

  useEffect(() => {
    if (isAnimatingRef.current) {
      return;
    }

    isAnimatingRef.current = true;

    const runAnimation = async () => {
      // Wait for start delay
      await new Promise((resolve) => setTimeout(resolve, ANIMATION.startDelayMs));

      while (isAnimatingRef.current) {
        // 1. Hint + wiggle (plain JS behavior) - use start icon
        setCurrentHandIcon(handStartIcon);
        setCurrentHandLabel('');
        await animateHandX(0, ANIMATION.hint.settleDurationMs, 'easeOut');

        if (ANIMATION.hint.wiggle.enabled) {
          const wiggleSteps = ANIMATION.hint.wiggle.cycles * 2; // left/right
          const xs: number[] = [0];
          for (let i = 0; i < wiggleSteps; i += 1) {
            const isLeft = i % 2 === 0;
            xs.push(isLeft ? -ANIMATION.hint.wiggle.distancePx : ANIMATION.hint.wiggle.distancePx);
          }
          xs.push(0);

          await animateHandX(
            xs,
            ANIMATION.hint.wiggle.durationMs,
            'easeInOut',
            xs.map((_, idx) => idx / (xs.length - 1)),
          );
        } else {
          await new Promise((resolve) => setTimeout(resolve, ANIMATION.hint.wiggle.durationMs));
        }

        // 2. Small pause after hint
        await new Promise((resolve) => setTimeout(resolve, ANIMATION.hint.pauseAfterMs));

        // 3. Hand moves right (right swipe - about 150px) - card moves with it - use YES icon
        setCurrentHandIcon(handYesIcon);
        setCurrentHandLabel(swipeOptions.right.label);
        await Promise.all([
          animateHandX(ANIMATION.swipe.handDistancePx, ANIMATION.swipe.durationMs, 'easeOut'),
          animateCardTo(ANIMATION.swipe.cardDistancePx, ANIMATION.swipe.durationMs),
        ]);

        // 4. Hand and card move back to center - use start icon
        setCurrentHandIcon(handStartIcon);
        setCurrentHandLabel('');
        await Promise.all([
          animateHandX(0, ANIMATION.returnToCenter.durationMs, 'easeInOut'),
          animateCardBackToCenter(ANIMATION.swipe.cardDistancePx, ANIMATION.returnToCenter.durationMs),
        ]);

        // 5. Pause before left swipe
        await new Promise((resolve) => setTimeout(resolve, ANIMATION.pauseBetweenSidesMs));

        // 6. Hand moves left (left swipe - about -150px) - card moves with it - use NO icon
        setCurrentHandIcon(handNoIcon);
        setCurrentHandLabel(swipeOptions.left.label);
        await Promise.all([
          animateHandX(-ANIMATION.swipe.handDistancePx, ANIMATION.swipe.durationMs, 'easeOut'),
          animateCardTo(-ANIMATION.swipe.cardDistancePx, ANIMATION.swipe.durationMs),
        ]);

        // 7. Hand and card move back to center - use start icon
        setCurrentHandIcon(handStartIcon);
        setCurrentHandLabel('');
        await Promise.all([
          animateHandX(0, ANIMATION.returnToCenter.durationMs, 'easeInOut'),
          animateCardBackToCenter(-ANIMATION.swipe.cardDistancePx, ANIMATION.returnToCenter.durationMs),
        ]);

        // 8. Pause before next cycle
        onAnimationCycleComplete?.();
        await new Promise((resolve) => setTimeout(resolve, ANIMATION.pauseBetweenCyclesMs));
      }
    };

    runAnimation();

    return () => {
      isAnimatingRef.current = false;
      handAnimRef.current?.cancel();
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
        animationRef.current = null;
      }
    };
  }, [animateHandX, onCardMove, swipeOptions.left.label, swipeOptions.right.label, onAnimationCycleComplete]);

  return (
    <div
      id={id}
      className={`${styles.swipeTutorialOverlay} ${className}`.trim()}
    >
      <div
        ref={handRef}
        className={styles.handContainer}
      >
        <HandIcon
          size={tutorialUiConfig.size}
          src={currentHandIcon}
          color={tutorialUiConfig.color}
          opacity={tutorialUiConfig.opacity}
          alt="Swipe tutorial hand"
          label={currentHandLabel}
          verticalPosition={tutorialUiConfig.verticalPosition}
        />
      </div>
    </div>
  );
};
