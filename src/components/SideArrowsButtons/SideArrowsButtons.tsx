import React, { useState, useRef, useEffect } from 'react';
import { Creation } from '../../lib/types';
import { InteractionsEventBus } from '../../lib/InteractionsEventBus';
import { HorizontalCtaTooltip } from '../HorizontalCtaTooltip/HorizontalCtaTooltip';
import './SideArrowsButtons.css';

export interface SideArrowsButton {
  id: string;
  action: 'like' | 'dislike' | 'maybe' | 'seen';
  label: string;
  icon: string;
  altText: string;
  enabled: boolean;
}

export interface SideArrowsButtonsProps {
  buttons: SideArrowsButton[];
  creation?: Creation;
  interactionsEventBus?: InteractionsEventBus;
  ctaText?: string;
  isDemoMode?: boolean;
  buttonClass?: string;
  containerClass?: string;
  labelClass?: string;
  onButtonClick?: (action: 'like' | 'dislike' | 'maybe' | 'seen', buttonId: string) => void;
  isAnimating?: boolean;
  visible?: boolean;
  className?: string;
  id?: string;
}

export const SideArrowsButtons: React.FC<SideArrowsButtonsProps> = ({
  buttons,
  creation,
  interactionsEventBus,
  ctaText,
  isDemoMode = false,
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

  // Find enabled buttons
  const likeButton = buttons.find((btn) => btn.action === 'like' && btn.enabled);
  const dislikeButton = buttons.find((btn) => btn.action === 'dislike' && btn.enabled);
  const maybeButton = buttons.find((btn) => btn.action === 'maybe' && btn.enabled);
  const seenButton = buttons.find((btn) => btn.action === 'seen' && btn.enabled);

  // Get arrow direction for each action
  const getArrowDirection = (action: 'like' | 'dislike' | 'maybe' | 'seen'): 'left' | 'right' | 'up' | 'down' => {
    switch (action) {
      case 'like':
        return 'right';
      case 'dislike':
        return 'left';
      case 'maybe':
        return 'up';
      case 'seen':
        return 'down';
      default:
        return 'right';
    }
  };

  // Handle button click animation
  const handleButtonClick = (button: SideArrowsButton) => {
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

  // Get animation class for button
  const getAnimationClass = (action: 'like' | 'dislike' | 'maybe' | 'seen'): string => {
    return `button-${action}-animation`;
  };

  if (!visible) {
    return null;
  }

  // Show tooltip in demo mode
  const showTooltip = isDemoMode && ctaText && ctaText.trim().length > 0;

  return (
    <div
      id={id}
      className={`side-buttons-container ${containerClass || ''} ${className}`.trim()}
    >
      <div className="side-buttons-wrapper">
        {/* Maybe button - top center */}
        {maybeButton && (
          <div
            className="arrow-button"
            style={{
              gridColumn: '2',
              gridRow: '1',
              justifySelf: 'center',
            }}
          >
            <div
              className={`button side-button ${maybeButton.action}-btn round-button ${buttonClass || ''} ${
                animatingButtonId === maybeButton.id ? getAnimationClass('maybe') : ''
              }`.trim()}
              onClick={() => handleButtonClick(maybeButton)}
              style={{
                cursor: 'pointer',
                pointerEvents: 'auto',
                position: 'relative',
              }}
            >
              <div
                className="arrow-icon arrow-up"
                aria-label={maybeButton.altText}
              />
              <span
                className={`button-label side-label ${labelClass || ''}`.trim()}
              >
                {maybeButton.label}
              </span>
            </div>
          </div>
        )}

        {/* Dislike button - left center */}
        {dislikeButton && (
          <div
            className="arrow-button"
            style={{
              gridColumn: '1',
              gridRow: '2',
              justifySelf: 'flex-start',
              alignSelf: 'center',
            }}
          >
            <div
              className={`button side-button ${dislikeButton.action}-btn round-button ${buttonClass || ''} ${
                animatingButtonId === dislikeButton.id ? getAnimationClass('dislike') : ''
              }`.trim()}
              onClick={() => handleButtonClick(dislikeButton)}
              style={{
                cursor: 'pointer',
                pointerEvents: 'auto',
                position: 'relative',
              }}
            >
              <div
                className="arrow-icon arrow-left"
                aria-label={dislikeButton.altText}
              />
              <span
                className={`button-label side-label ${labelClass || ''}`.trim()}
              >
                {dislikeButton.label}
              </span>
            </div>
          </div>
        )}

        {/* CTA Tooltip in center (demo mode) */}
        {showTooltip && (
          <div
            style={{
              gridColumn: '2',
              gridRow: '2',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <HorizontalCtaTooltip
              creation={creation}
              interactionsEventBus={interactionsEventBus}
              tooltipText={ctaText}
              currentCardIndex={0}
            />
          </div>
        )}

        {/* Like button - right center */}
        {likeButton && (
          <div
            className="arrow-button"
            style={{
              gridColumn: '3',
              gridRow: '2',
              justifySelf: 'flex-end',
              alignSelf: 'center',
            }}
          >
            <div
              className={`button side-button ${likeButton.action}-btn round-button ${buttonClass || ''} ${
                animatingButtonId === likeButton.id ? getAnimationClass('like') : ''
              }`.trim()}
              onClick={() => handleButtonClick(likeButton)}
              style={{
                cursor: 'pointer',
                pointerEvents: 'auto',
                position: 'relative',
              }}
            >
              <div
                className="arrow-icon arrow-right"
                aria-label={likeButton.altText}
              />
              <span
                className={`button-label side-label ${labelClass || ''}`.trim()}
              >
                {likeButton.label}
              </span>
            </div>
          </div>
        )}

        {/* Seen button - bottom center */}
        {seenButton && (
          <div
            className="arrow-button"
            style={{
              gridColumn: '2',
              gridRow: '3',
              justifySelf: 'center',
            }}
          >
            <div
              className={`button side-button ${seenButton.action}-btn round-button ${buttonClass || ''} ${
                animatingButtonId === seenButton.id ? getAnimationClass('seen') : ''
              }`.trim()}
              onClick={() => handleButtonClick(seenButton)}
              style={{
                cursor: 'pointer',
                pointerEvents: 'auto',
                position: 'relative',
              }}
            >
              <div
                className="arrow-icon arrow-down"
                aria-label={seenButton.altText}
              />
              <span
                className={`button-label side-label ${labelClass || ''}`.trim()}
              >
                {seenButton.label}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
