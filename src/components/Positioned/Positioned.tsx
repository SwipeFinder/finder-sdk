import React, { ReactNode } from 'react';
import styles from './Positioned.module.css';

export interface PositionedProps {
  /** Children to wrap */
  children: ReactNode;
  /** X position (left) in pixels or percentage */
  x?: number | string;
  /** Y position (top) in pixels or percentage */
  y?: number | string;
  /** Whether to center the content using transform */
  centered?: boolean;
  /** Z-index for stacking */
  zIndex?: number;
  /** Additional CSS class name */
  className?: string;
}

/**
 * Positioned - Wrapper component that positions children absolutely
 * Allows positioning via x/y coordinates and optional centering
 */
export const Positioned: React.FC<PositionedProps> = ({
  children,
  x,
  y,
  centered = false,
  zIndex,
  className = '',
}) => {
  const containerStyle: React.CSSProperties = {
    ...(x !== undefined && {
      left: typeof x === 'number' ? `${x}px` : x,
    }),
    ...(y !== undefined && {
      top: typeof y === 'number' ? `${y}px` : y,
    }),
    ...(centered && {
      transform: 'translate(-50%, -50%)',
    }),
    ...(zIndex !== undefined && { zIndex }),
  };

  return (
    <div className={`${styles.container} ${className}`.trim()} style={containerStyle}>
      {children}
    </div>
  );
};
