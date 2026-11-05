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

/** Hand size at which the label uses its base font size (matches the creative hand). */
const LABEL_BASE_HAND_SIZE_PX = 120;
const LABEL_BASE_FONT_SIZE_PX = 16;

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
    opacity: 1,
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
      // Applies to both the hand and its label
      opacity: opacity / 100,
    }}>
      <div
        role="img"
        aria-label={alt}
        className={styles.handIcon}
        style={handMaskStyle}
      />
      <div className={styles.handLabelWrapper} style={{ color }}>
        <span
          className={styles.handLabel}
          style={{ color, fontSize: `${(LABEL_BASE_FONT_SIZE_PX * size) / LABEL_BASE_HAND_SIZE_PX}px` }}
        >
          {label}
        </span>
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
    // A gentle, partial drag that mimics grabbing the card and pulling it a
    // little — first left, then right — without ever committing a swipe.
    drag: {
      distancePx: 80,
      durationMs: 650,
      holdMs: 250,
    },
    returnToCenter: {
      durationMs: 450,
    },
    pauseBetweenSidesMs: 350,
    pauseBetweenCyclesMs: 800,
  } as const;

  const handRef = useRef<HTMLDivElement>(null);
  const handXRef = useRef(0);
  const handAnimRef = useRef<Animation | null>(null);
  const animationRef = useRef<number | null>(null);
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
  // Animation sequence (mirrors a real, partial swipe attempt):
  // 1. Grab and gently drag the card LEFT (card tilts with the hand)
  // 2. Hold briefly, then ease back to center
  // 3. Grab and gently drag the card RIGHT (card tilts with the hand)
  // 4. Ease back to center
  // 5. Loop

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
    // Each effect run owns its own loop; a restarted effect (e.g. new labels)
    // must stop the previous loop instead of running two loops at once.
    let active = true;

    const runAnimation = async () => {
      // Wait for start delay
      await new Promise((resolve) => setTimeout(resolve, ANIMATION.startDelayMs));
      if (!active) return;

      const { distancePx, durationMs, holdMs } = ANIMATION.drag;

      while (active) {
        // 1. Grab and gently drag the card LEFT - hand and card move together,
        //    the card tilts exactly like a real (partial) swipe - use NO icon.
        setCurrentHandIcon(handNoIcon);
        setCurrentHandLabel(swipeOptions.left.label);
        await Promise.all([
          animateHandX(-distancePx, durationMs, 'easeOut'),
          animateCardTo(-distancePx, durationMs),
        ]);
        if (!active) return;
        await new Promise((resolve) => setTimeout(resolve, holdMs));
        if (!active) return;

        // 2. Ease back to center - use start icon.
        setCurrentHandIcon(handStartIcon);
        setCurrentHandLabel('');
        await Promise.all([
          animateHandX(0, ANIMATION.returnToCenter.durationMs, 'easeInOut'),
          animateCardBackToCenter(-distancePx, ANIMATION.returnToCenter.durationMs),
        ]);
        if (!active) return;

        // 3. Pause before the right side.
        await new Promise((resolve) => setTimeout(resolve, ANIMATION.pauseBetweenSidesMs));
        if (!active) return;

        // 4. Grab and gently drag the card RIGHT - use YES icon.
        setCurrentHandIcon(handYesIcon);
        setCurrentHandLabel(swipeOptions.right.label);
        await Promise.all([
          animateHandX(distancePx, durationMs, 'easeOut'),
          animateCardTo(distancePx, durationMs),
        ]);
        if (!active) return;
        await new Promise((resolve) => setTimeout(resolve, holdMs));
        if (!active) return;

        // 5. Ease back to center - use start icon.
        setCurrentHandIcon(handStartIcon);
        setCurrentHandLabel('');
        await Promise.all([
          animateHandX(0, ANIMATION.returnToCenter.durationMs, 'easeInOut'),
          animateCardBackToCenter(distancePx, ANIMATION.returnToCenter.durationMs),
        ]);
        if (!active) return;

        // 6. Pause before the next cycle.
        onAnimationCycleComplete?.();
        await new Promise((resolve) => setTimeout(resolve, ANIMATION.pauseBetweenCyclesMs));
        if (!active) return;
      }
    };

    runAnimation();

    return () => {
      active = false;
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
