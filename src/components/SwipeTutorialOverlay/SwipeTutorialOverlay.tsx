import React, { useEffect, useRef, useState } from 'react';
import { motion, useAnimationControls } from 'motion/react';
import styles from './SwipeTutorialOverlay.module.css';
import handStartIcon from '../../assets/tutorial/hand-hint.svg';
import handYesIcon from '../../assets/tutorial/hand-yes.svg';
import handNoIcon from '../../assets/tutorial/hand-no.svg';
import { TutorialUIConfig } from '../../types/FeedUIConfig';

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
    WebkitMaskImage: `url(${src})`,
    maskImage: `url(${src})`,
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
  const animationDuration = 2000;
  const startDelay = 500;
  const handControls = useAnimationControls();
  const animationRef = useRef<number | null>(null);
  const isAnimatingRef = useRef(false);
  const [currentHandIcon, setCurrentHandIcon] = useState(handStartIcon);
  const [currentHandLabel, setCurrentHandLabel] = useState('');
  // Animation sequence:
  // 1. Hand moves slightly right (hint)
  // 2. Pause
  // 3. Hand moves right (right swipe) - card moves with it
  // 4. Hand moves back to center
  // 5. Hand moves left (left swipe) - card moves with it
  // 6. Hand moves back to center
  // 7. Loop

  useEffect(() => {
    if (isAnimatingRef.current) {
      return;
    }

    isAnimatingRef.current = true;

    const runAnimation = async () => {
      // Wait for start delay
      await new Promise((resolve) => setTimeout(resolve, startDelay));

      while (isAnimatingRef.current) {
        // 1. Hand moves slightly right (hint - about 20px) - use start icon
        setCurrentHandIcon(handStartIcon);
        setCurrentHandLabel('');
        await handControls.start({
          x: 0,
          transition: {
            duration: 0.4,
            ease: 'easeOut',
          },
        });

        // 2. Pause (1 second)
        await new Promise((resolve) => setTimeout(resolve, 1000));

        // 3. Hand moves right (right swipe - about 150px) - card moves with it - use YES icon
        setCurrentHandIcon(handYesIcon);
        setCurrentHandLabel(swipeOptions.right.label);
        await Promise.all([
          handControls.start({
            x: 90,
            transition: {
              duration: animationDuration / 1000,
              ease: 'easeOut',
            },
          }),
          onCardMove ? new Promise<void>((resolve) => {
            // Animate card movement
            const startTime = Date.now();
            const cardDistance = 100;
            const animateCard = () => {
              const elapsed = Date.now() - startTime;
              const progress = Math.min(elapsed / animationDuration, 1);
              const eased = 1 - Math.pow(1 - progress, 3); // easeOut cubic
              const currentX = cardDistance * eased;
              onCardMove(currentX);

              if (progress < 1) {
                animationRef.current = requestAnimationFrame(animateCard);
              } else {
                resolve();
              }
            };
            animateCard();
          }) : Promise.resolve(),
        ]);

        // 4. Hand and card move back to center - use start icon
        setCurrentHandIcon(handStartIcon);
        setCurrentHandLabel('');
        await Promise.all([
          handControls.start({
            x: 0,
            transition: {
              duration: 0.5,
              ease: 'easeInOut',
            },
          }),
          onCardMove ? new Promise<void>((resolve) => {
            // Animate card back to center
            const startTime = Date.now();
            const startX = 100;
            const duration = 500;
            const animateCard = () => {
              const elapsed = Date.now() - startTime;
              const progress = Math.min(elapsed / duration, 1);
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
          }) : Promise.resolve(),
        ]);

        // 5. Pause before left swipe
        await new Promise((resolve) => setTimeout(resolve, 500));

        // 6. Hand moves left (left swipe - about -150px) - card moves with it - use NO icon
        setCurrentHandIcon(handNoIcon);
        setCurrentHandLabel(swipeOptions.left.label);
        await Promise.all([
          handControls.start({
            x: -90,
            transition: {
              duration: animationDuration / 1000,
              ease: 'easeOut',
            },
          }),
          onCardMove ? new Promise<void>((resolve) => {
            // Animate card movement
            const startTime = Date.now();
            const cardDistance = -100;
            const animateCard = () => {
              const elapsed = Date.now() - startTime;
              const progress = Math.min(elapsed / animationDuration, 1);
              const eased = 1 - Math.pow(1 - progress, 3); // easeOut cubic
              const currentX = cardDistance * eased;
              onCardMove(currentX);

              if (progress < 1) {
                animationRef.current = requestAnimationFrame(animateCard);
              } else {
                resolve();
              }
            };
            animateCard();
          }) : Promise.resolve(),
        ]);

        // 7. Hand and card move back to center - use start icon
        setCurrentHandIcon(handStartIcon);
        setCurrentHandLabel('');
        await Promise.all([
          handControls.start({
            x: 0,
            transition: {
              duration: 0.5,
              ease: 'easeInOut',
            },
          }),
          onCardMove ? new Promise<void>((resolve) => {
            // Animate card back to center
            const startTime = Date.now();
            const startX = -100;
            const duration = 500;
            const animateCard = () => {
              const elapsed = Date.now() - startTime;
              const progress = Math.min(elapsed / duration, 1);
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
          }) : Promise.resolve(),
        ]);

        // 8. Pause before next cycle
        onAnimationCycleComplete?.();
        await new Promise((resolve) => setTimeout(resolve, 1000));
      }
    };

    runAnimation();

    return () => {
      isAnimatingRef.current = false;
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
        animationRef.current = null;
      }
    };
  }, [handControls, onCardMove, animationDuration, startDelay]);

  return (
    <div
      id={id}
      className={`${styles.swipeTutorialOverlay} ${className}`.trim()}
    >
      <motion.div
        className={styles.handContainer}
        animate={handControls}
        initial={{ x: 0 }}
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
      </motion.div>
    </div>
  );
};
