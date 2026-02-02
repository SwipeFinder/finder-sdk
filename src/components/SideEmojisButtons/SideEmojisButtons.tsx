import React, { useState, useRef, useEffect } from 'react';
import './SideEmojisButtons.css';

export interface SideEmojisButton {
  id: string;
  action: 'like' | 'dislike';
  label: string;
  icon: string;
  altText: string;
}

export interface SideEmojisButtonsProps {
  buttons: SideEmojisButton[];
  buttonClass?: string;
  containerClass?: string;
  labelClass?: string;
  onButtonClick?: (action: 'like' | 'dislike', buttonId: string) => void;
  isAnimating?: boolean;
  visible?: boolean;
  className?: string;
  id?: string;
}

export const SideEmojisButtons: React.FC<SideEmojisButtonsProps> = ({
  buttons,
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
  const animationTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Find like and dislike buttons
  const likeButton = buttons.find((btn) => btn.action === 'like');
  const dislikeButton = buttons.find((btn) => btn.action === 'dislike');

  // Handle button click animation
  const handleButtonClick = (button: SideEmojisButton) => {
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

  if (!visible) {
    return null;
  }

  return (
    <div
      id={id}
      className={`side-buttons-container contrast-mode ${containerClass || ''} ${className}`.trim()}
    >
      <div className="side-buttons-wrapper">
        {/* Dislike button on the left */}
        {dislikeButton && (
          <div className="side-button-container side-button-left">
            <div
              className={`button side-button dislike-btn ${buttonClass || ''} contrast-mode-button contrast-mode-dislike ${
                animatingButtonId === dislikeButton.id ? 'button-dislike-animation' : ''
              }`.trim()}
              onClick={() => handleButtonClick(dislikeButton)}
              style={{
                cursor: 'pointer',
                pointerEvents: 'auto',
              }}
            >
              <img
                src={dislikeButton.icon}
                alt={dislikeButton.altText}
                className="emoji-icon"
              />
            </div>
            <span
              className={`button-label contrast-mode-label ${labelClass || ''}`.trim()}
            >
              {dislikeButton.label}
            </span>
          </div>
        )}

        {/* Like button on the right */}
        {likeButton && (
          <div className="side-button-container side-button-right">
            <div
              className={`button side-button like-btn ${buttonClass || ''} contrast-mode-button contrast-mode-like ${
                animatingButtonId === likeButton.id ? 'button-like-animation' : ''
              }`.trim()}
              onClick={() => handleButtonClick(likeButton)}
              style={{
                cursor: 'pointer',
                pointerEvents: 'auto',
              }}
            >
              <img
                src={likeButton.icon}
                alt={likeButton.altText}
                className="emoji-icon"
              />
            </div>
            <span
              className={`button-label contrast-mode-label ${labelClass || ''}`.trim()}
            >
              {likeButton.label}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
