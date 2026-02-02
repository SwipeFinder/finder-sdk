import React from 'react';
import volumeOffSrc from '../../assets/icons/volume-off.svg';
import volumeOnSrc from '../../assets/icons/volume-on.svg';
import './VolumeControl.css';

export interface VolumeControlProps {
  /** Current mute state */
  isMuted: boolean;
  /** Callback when mute state should be toggled */
  onToggleMute: () => void;
  /** Whether the control should be visible */
  visible?: boolean;
  /** Position of the control */
  position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  /** Additional CSS class name */
  className?: string;
}

export const VolumeControl: React.FC<VolumeControlProps> = ({
  isMuted,
  onToggleMute,
  visible = true,
  position = 'top-right',
  className = '',
}) => {
  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onToggleMute();
  };

  if (!visible) {
    return null;
  }

  const positionStyles = (() => {
    switch (position) {
      case 'top-left':
        return { top: '10px', left: '10px' };
      case 'top-right':
        return { top: '10px', right: '10px' };
      case 'bottom-left':
        return { bottom: '80px', left: '15px' };
      case 'bottom-right':
        return { bottom: '80px', right: '15px' };
      default:
        return { top: '10px', right: '10px' };
    }
  })();

  return (
    <div
      className={`volume-control ${className}`.trim()}
      style={{
        ...positionStyles,
        position: 'absolute',
        zIndex: 1100,
        width: '30px',
        height: '30px',
        cursor: 'pointer',
      }}
      onClick={handleClick}
    >
      <img
        src={isMuted ? volumeOffSrc : volumeOnSrc}
        alt="Volume control"
        style={{
          width: '100%',
          height: '100%',
        }}
      />
    </div>
  );
};
