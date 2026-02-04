import React, { useState, useRef, useEffect } from 'react';
import volumeOffSrc from '../../assets/icons/volume-off.svg';
import volumeOnSrc from '../../assets/icons/volume-on.svg';
import './VolumeControl.css';

export interface VolumeControlProps {
  /** Current mute state */
  isMuted: boolean;
  /** Current volume (0-1) */
  volume?: number;
  /** Callback when mute state should be toggled */
  onToggleMute: () => void;
  /** Callback when volume changes */
  onVolumeChange?: (volume: number) => void;
  /** Whether the control should be visible */
  visible?: boolean;
  /** Position of the control */
  position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  /** Size of the control */
  size?: number;
  /** Volume control */
  volumeControl: boolean;
  /** Additional CSS class name */
  className?: string;
}

export const VolumeControl: React.FC<VolumeControlProps> = ({
  isMuted,
  volume = 0.5,
  onToggleMute,
  onVolumeChange,
  visible = true,
  position = 'top-right',
  size = 30,
  volumeControl = false,
  className = '',
}) => {
  const [localVolume, setLocalVolume] = useState(volume);

  // Sync local volume with prop
  useEffect(() => {
    setLocalVolume(volume);
  }, [volume]);

  // Determine slider position based on control position
  const sliderPosition = position === 'top-left' || position === 'bottom-left' ? 'right' : 'left';

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onToggleMute();
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseFloat(e.target.value);
    setLocalVolume(newVolume);
    if (onVolumeChange) {
      onVolumeChange(newVolume);
    }
    // Apply volume to all video elements
    const allVideoElements = document.querySelectorAll('hls-video.card-video, video.card-video');
    allVideoElements.forEach((video) => {
      (video as HTMLVideoElement).volume = newVolume;
    });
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
      className={`volume-control volume-control-${position} ${className}`.trim()}
      style={{
        ...positionStyles,
        position: 'absolute',
        height: size,
      }}
    >
      <div
        className="volume-control-button"
        onClick={handleClick}
        style={{
          height: size
        }}
      >
        <img
          src={isMuted ? volumeOffSrc : volumeOnSrc}
          alt="Volume control"
        />
      </div>

      {volumeControl && (
        <div
          className={`volume-slider volume-slider-${sliderPosition}`}
          onClick={(e) => e.stopPropagation()}
          style={{
            height: size,
            borderRadius: size,
          }}
        >
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={localVolume}
            onChange={handleVolumeChange}
            className="volume-slider-input"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
};
