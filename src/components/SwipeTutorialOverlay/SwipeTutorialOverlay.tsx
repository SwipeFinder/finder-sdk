import React, { useEffect, useRef, useState } from 'react';
import { motion, useAnimationControls } from 'motion/react';
import styles from './SwipeTutorialOverlay.module.css';
import handStartIcon from '../../assets/tutorial/large-Start-Hand.png';
import handYesIcon from '../../assets/tutorial/large-YES.png';
import handNoIcon from '../../assets/tutorial/large-NO.png';

export interface SwipeTutorialOverlayProps {
  /** Whether the overlay is visible */
  visible?: boolean;
  /** Callback to move the card asset (receives x offset) */
  onCardMove?: (x: number) => void;
  /** Animation duration in milliseconds */
  animationDuration?: number;
  /** Delay before starting animation in milliseconds */
  startDelay?: number;
  /** Additional CSS class name */
  className?: string;
  /** Container element ID */
  id?: string;
}

/**
 * Hand icon - changes based on swipe direction
 * Uses PNG image files from assets
 */
const HandIcon: React.FC<{ size?: number; src: string; alt: string }> = ({ size = 80, src, alt }) => {
  return (
    <img
      src={src}
      alt={alt}
      className={styles.handIcon}
      style={{
        width: `${size}px`,
        height: `${size}px`,
      }}
    />
  );
};

/**
 * SwipeTutorialOverlay - Animated overlay showing swipe tutorial
 * Displays a hand with two arrows and animates to demonstrate swiping gestures
 */
export const SwipeTutorialOverlay: React.FC<SwipeTutorialOverlayProps> = ({
  visible = true,
  onCardMove,
  animationDuration = 3000,
  startDelay = 500,
  className = '',
  id = 'swipeTutorialOverlay',
}) => {
  const handControls = useAnimationControls();
  const animationRef = useRef<number | null>(null);
  const isAnimatingRef = useRef(false);
  const [currentHandIcon, setCurrentHandIcon] = useState(handStartIcon);

  // Animation sequence:
  // 1. Hand moves slightly right (hint)
  // 2. Pause
  // 3. Hand moves right (right swipe) - card moves with it
  // 4. Hand moves back to center
  // 5. Hand moves left (left swipe) - card moves with it
  // 6. Hand moves back to center
  // 7. Loop

  useEffect(() => {
    if (!visible) {
      // Reset position when hidden
      handControls.set({ x: 0 });
      setCurrentHandIcon(handStartIcon);
      if (onCardMove) {
        onCardMove(0);
      }
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
        animationRef.current = null;
      }
      isAnimatingRef.current = false;
      return;
    }

    if (isAnimatingRef.current) {
      return;
    }

    isAnimatingRef.current = true;

    const runAnimation = async () => {
      // Wait for start delay
      await new Promise((resolve) => setTimeout(resolve, startDelay));

      while (visible && isAnimatingRef.current) {
        // 1. Hand moves slightly right (hint - about 20px) - use start icon
        setCurrentHandIcon(handStartIcon);
        await handControls.start({
          x: 20,
          transition: {
            duration: 0.4,
            ease: 'easeOut',
          },
        });

        // 2. Pause (1 second)
        await new Promise((resolve) => setTimeout(resolve, 1000));

        // 3. Hand moves right (right swipe - about 150px) - card moves with it - use YES icon
        setCurrentHandIcon(handYesIcon);
        await Promise.all([
          handControls.start({
            x: 150,
            transition: {
              duration: animationDuration / 1000,
              ease: 'easeOut',
            },
          }),
          onCardMove ? new Promise<void>((resolve) => {
            // Animate card movement
            const startTime = Date.now();
            const cardDistance = 150;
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
            const startX = 150;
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
        await Promise.all([
          handControls.start({
            x: -150,
            transition: {
              duration: animationDuration / 1000,
              ease: 'easeOut',
            },
          }),
          onCardMove ? new Promise<void>((resolve) => {
            // Animate card movement
            const startTime = Date.now();
            const cardDistance = -150;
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
            const startX = -150;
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
  }, [visible, handControls, onCardMove, animationDuration, startDelay]);

  if (!visible) {
    return null;
  }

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
          size={80} 
          src={currentHandIcon}
          alt="Swipe tutorial hand"
        />
      </motion.div>
    </div>
  );
};
