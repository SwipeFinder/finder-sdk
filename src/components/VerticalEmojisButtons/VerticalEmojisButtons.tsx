import React, { useState, useRef, useEffect } from 'react';
import { Creation } from '../../lib/types';
import { InteractionsEventBus } from '../../lib/InteractionsEventBus';
import { VerticalCtaTooltip } from '../VerticalCtaTooltip/VerticalCtaTooltip';
import './VerticalEmojisButtons.css';

export interface VerticalEmojisButton {
  id: string;
  action: 'like' | 'dislike' | 'maybe' | 'seen';
  label: string;
  icon: string;
  altText: string;
}

export interface VerticalEmojisButtonsProps {
  buttons: VerticalEmojisButton[];
  creation?: Creation;
  interactionsEventBus?: InteractionsEventBus;
  tooltipText?: string;
  tooltipTextColor?: string;
  tooltipTextSize?: number;
  tooltipBackgroundColor?: string;
  tooltipKeep?: boolean;
  verticalPosition?: number;
  horizontalPosition?: number;
  buttonClass?: string;
  containerClass?: string;
  labelClass?: string;
  onButtonClick?: (action: 'like' | 'dislike' | 'maybe' | 'seen', buttonId: string) => void;
  isAnimating?: boolean;
  visible?: boolean;
  className?: string;
  id?: string;
}

export const VerticalEmojisButtons: React.FC<VerticalEmojisButtonsProps> = ({
  buttons,
  creation,
  interactionsEventBus,
  tooltipText,
  tooltipTextColor,
  tooltipTextSize,
  tooltipBackgroundColor,
  tooltipKeep,
  verticalPosition,
  horizontalPosition,
  buttonClass,
  containerClass,
  labelClass,
  onButtonClick,
  isAnimating = false,
  visible = true,
  className = '',
  id = 'buttonsContainer',
}) => {
  const [animatingButtonId, setAnimatingButtonId] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const animationTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Apply positioning
  useEffect(() => {
    if (!containerRef.current) return;

    containerRef.current.style.position = 'absolute';
    if (verticalPosition !== undefined) {
      containerRef.current.style.top = `${verticalPosition}px`;
    }
    if (horizontalPosition !== undefined) {
      containerRef.current.style.right = `${horizontalPosition}px`;
    }
  }, [verticalPosition, horizontalPosition]);

  // Handle button click animation
  const handleButtonClick = (button: VerticalEmojisButton) => {
    if (isAnimating) return;

    // Set animating state
    setAnimatingButtonId(button.id);

    // Clear any existing timeout
    if (animationTimeoutRef.current) {
      clearTimeout(animationTimeoutRef.current);
    }

    // Remove animation after 300ms
    animationTimeoutRef.current = setTimeout(() => {
      setAnimatingButtonId(null);
    }, 300);

    // Call the callback
    if (onButtonClick) {
      onButtonClick(button.action, button.id);
    }
  };

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (animationTimeoutRef.current) {
        clearTimeout(animationTimeoutRef.current);
      }
    };
  }, []);

  // Get tooltip text from props or creation
  const currentTooltipText = tooltipText ?? creation?.tooltipText;
  const showTooltip = currentTooltipText && currentTooltipText.trim().length > 0;

  if (!visible) {
    return null;
  }

  return (
    <div
      ref={containerRef}
      id={id}
      className={`vertical-emojis-buttons contrast-mode ${containerClass || ''} ${className}`.trim()}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      }}
    >
      {showTooltip && (
        <VerticalCtaTooltip
          creation={creation}
          interactionsEventBus={interactionsEventBus}
          tooltipText={tooltipText}
          tooltipTextColor={tooltipTextColor}
          tooltipTextSize={tooltipTextSize}
          tooltipBackgroundColor={tooltipBackgroundColor}
          tooltipKeep={tooltipKeep}
          buttonContainerId={id}
        />
      )}
      {buttons.map((button) => {
        const isAnimating = animatingButtonId === button.id;
        return (
          <div key={button.id} className="button-container">
            <div
              className={`button ${button.action}-btn ${buttonClass || ''} contrast-mode-button contrast-mode-${button.action} ${
                isAnimating ? `button-${button.action}-animation` : ''
              }`.trim()}
              onClick={() => handleButtonClick(button)}
              style={{
                cursor: 'pointer',
              }}
            >
              <img
                src={button.icon}
                alt={button.altText}
                className="emoji-icon"
              />
            </div>
            <span
              className={`button-label contrast-mode-label ${labelClass || ''}`.trim()}
            >
              {button.label}
            </span>
          </div>
        );
      })}
    </div>
  );
};
