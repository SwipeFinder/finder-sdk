import React, { useState, useEffect, useRef, ReactNode } from 'react';
import closeIcon from '../../assets/icons/close.svg';
import styles from './Drawer.module.css';

export interface DrawerProps {
  isOpen: boolean;
  onClose: () => void;
  height?: string;
  maxHeight?: string;
  showHandle?: boolean;
  showCloseButton?: boolean;
  className?: string;
  closeButtonText?: string;
  /** Whether to handle ESC key press (default: true) */
  handleEscKey?: boolean;
  /** Whether to lock body scroll when drawer is open (default: true) */
  lockBodyScroll?: boolean;
  /** Whether drawer should be positioned relative to parent container (default: false, uses fixed positioning) */
  scoped?: boolean;
  children?: ReactNode;
}

export const Drawer: React.FC<DrawerProps> = ({
  isOpen,
  onClose,
  height = '50%',
  maxHeight,
  showHandle = true,
  showCloseButton = true,
  className = '',
  closeButtonText = 'Close',
  handleEscKey = true,
  lockBodyScroll = true,
  scoped = false,
  children,
}) => {
  const drawerRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const [isAnimating, setIsAnimating] = useState(false);

  // Handle animation when drawer opens
  useEffect(() => {
    if (isOpen) {
      // Small delay to ensure smooth animation
      requestAnimationFrame(() => {
        setIsAnimating(true);
      });
    } else {
      setIsAnimating(false);
    }
  }, [isOpen]);


  // Calculate scrollbar width
  const getScrollbarWidth = (): number => {
    // Create a temporary div to measure scrollbar width
    const outer = document.createElement('div');
    outer.style.visibility = 'hidden';
    outer.style.overflow = 'scroll';
    // @ts-ignore - msOverflowStyle is a vendor-specific property
    outer.style.msOverflowStyle = 'scrollbar'; // needed for WinJS apps
    document.body.appendChild(outer);

    const inner = document.createElement('div');
    outer.appendChild(inner);

    const scrollbarWidth = outer.offsetWidth - inner.offsetWidth;

    outer.parentNode?.removeChild(outer);

    return scrollbarWidth;
  };

  // Find the scrollable parent container
  const findScrollableParent = (element: HTMLElement | null): HTMLElement | null => {
    if (!element || element === document.body) {
      return null;
    }

    const parent = element.parentElement;
    if (!parent) {
      return null;
    }

    const style = window.getComputedStyle(parent);
    const hasScroll = 
      style.overflow === 'auto' ||
      style.overflow === 'scroll' ||
      style.overflowY === 'auto' ||
      style.overflowY === 'scroll' ||
      parent.scrollHeight > parent.clientHeight;

    if (hasScroll) {
      return parent;
    }

    return findScrollableParent(parent);
  };

  // Handle ESC key press and scroll lock
  useEffect(() => {
    // Don't lock body scroll when drawer is scoped to a container
    if (!lockBodyScroll || scoped) {
      return;
    }

    const handleEscKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscKey);
      
      // Find the scrollable parent container
      const scrollableParent = drawerRef.current 
        ? findScrollableParent(drawerRef.current) 
        : null;
      
      // If no scrollable parent found, lock body scroll
      const targetElement = scrollableParent || document.body;
      
      // Calculate scrollbar width to prevent layout shift
      const scrollbarWidth = getScrollbarWidth();
      const computedStyle = window.getComputedStyle(targetElement);
      const paddingRight = computedStyle.paddingRight;
      const paddingRightValue = parseInt(paddingRight, 10) || 0;
      
      // Store original values to restore later
      const originalOverflow = targetElement.style.overflow;
      const originalPaddingRight = targetElement.style.paddingRight;
      
      // Apply styles
      targetElement.style.overflow = 'hidden';
      if (targetElement === document.body) {
        targetElement.style.paddingRight = `${paddingRightValue + scrollbarWidth}px`;
      }

      return () => {
        document.removeEventListener('keydown', handleEscKey);
        // Restore original styles
        targetElement.style.overflow = originalOverflow;
        targetElement.style.paddingRight = originalPaddingRight;
      };
    }

    return () => {
      document.removeEventListener('keydown', handleEscKey);
    };
  }, [isOpen, onClose, lockBodyScroll]);

  // Handle overlay click. It only counts when the press also *started* on the
  // overlay: a drag or text selection that begins inside the drawer and is
  // released over the overlay must not close it.
  const pressStartedOnOverlayRef = useRef(false);
  const handleOverlayPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    pressStartedOnOverlayRef.current = e.target === overlayRef.current;
  };
  const handleOverlayClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const startedOnOverlay = pressStartedOnOverlayRef.current;
    pressStartedOnOverlayRef.current = false;
    if (e.target === overlayRef.current && startedOnOverlay) {
      onClose();
    }
  };

  // Handle ESC key on drawer element
  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (handleEscKey && e.key === 'Escape') {
      onClose();
    }
  };


  const drawerStyle: React.CSSProperties = {
    height: height,
    ...(maxHeight && { maxHeight }),
  };

  const drawerClasses = `${styles.drawer} ${scoped ? styles.drawerScoped : ''} ${className} ${isAnimating ? styles.drawerOpen : ''}`.trim();
  const overlayClasses = `${styles.drawerOverlay} ${scoped ? styles.drawerOverlayScoped : ''} ${isAnimating ? styles.drawerOverlayVisible : ''}`.trim();

  // Don't render anything when drawer is closed
  if (!isOpen) {
    return null;
  }

  return (
    <>
      <div
        ref={overlayRef}
        className={overlayClasses}
        onPointerDownCapture={handleOverlayPointerDown}
        onClick={handleOverlayClick}
        aria-hidden={false}
      />
      <div
        ref={drawerRef}
        className={drawerClasses}
        style={drawerStyle}
        aria-hidden={false}
        role="dialog"
        aria-modal="true"
        onKeyDown={handleKeyDown}
        tabIndex={-1}
      >
        {showHandle && <div className={styles.drawerHandle} />}
        <div className={styles.drawerContent}>{children}</div>
        {showCloseButton && (
          <button
            className={styles.drawerCloseButton}
            onClick={onClose}
            aria-label="Close drawer"
          >
            <img
              src={closeIcon}
              alt="Close"
              className={styles.drawerCloseIcon}
            />
            {closeButtonText}
          </button>
        )}
      </div>
    </>
  );
};
