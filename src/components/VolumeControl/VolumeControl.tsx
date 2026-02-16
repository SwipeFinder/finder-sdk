import React, { useMemo } from 'react';
import volumeOffSrc from '../../assets/icons/volume-off.svg';
import volumeOnSrc from '../../assets/icons/volume-on.svg';
import styles from './VolumeControl.module.css';
import { VolumeControlUIConfig } from '../../types/FeedUIConfig';

export interface VolumeControlProps {
  /** Volume control UI configuration */
  volumeControlUIConfig: VolumeControlUIConfig;
  /** Current mute state */
  isMuted: boolean;
  /** Current volume (0-1) */
  volume: number;
  /** Whether the control should be visible */
  visible?: boolean;
  /** Additional CSS class name */
  className?: string;
  /** Callback when mute state should be toggled */
  onToggleMute: () => void;
  /** Callback when volume changes */
  onVolumeChange: (volume: number) => void;
}

export const VolumeControl: React.FC<VolumeControlProps> = ({
  volumeControlUIConfig,
  isMuted,
  volume,
  visible = true,
  className = '',
  onToggleMute,
  onVolumeChange,
}) => {
  const { position, size, volumeControl } = volumeControlUIConfig;
  const sliderPosition = position === 'top-left' || position === 'bottom-left' ? 'right' : 'left';

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onToggleMute();
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseFloat(e.target.value) || 1;
    if (isMuted) onToggleMute();
    onVolumeChange(newVolume);
  };

  if (!visible) {
    return null;
  }

  // Get position-specific class
  const positionClass = useMemo(() => {
    switch (position) {
      case 'top-left':
        return styles.volumeControlTopLeft;
      case 'top-right':
        return styles.volumeControlTopRight;
      case 'bottom-left':
        return styles.volumeControlBottomLeft;
      case 'bottom-right':
        return styles.volumeControlBottomRight;
      default:
        return styles.volumeControlTopRight;
    }
  }, [position]);

  return (
    <div
      className={`${styles.volumeControl} ${positionClass} ${className}`.trim()}
      style={{
        height: `${size}px`,
      }}
    >
      <div
        className={styles.volumeControlButton}
        onClick={handleClick}
        style={{
          height: `${size}px`,
        }}
      >
        <img
          src={isMuted ? volumeOffSrc : volumeOnSrc}
          alt="Volume control"
        />
      </div>

      {volumeControl && (
        <div
          className={`${styles.volumeSlider} ${sliderPosition === 'left' ? styles.volumeSliderLeft : styles.volumeSliderRight}`}
          onClick={(e) => e.stopPropagation()}
          style={{
            height: `${size}px`,
            borderRadius: `${size}px`,
          }}
        >
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={volume}
            onChange={handleVolumeChange}
            className={styles.volumeSliderInput}
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
};
