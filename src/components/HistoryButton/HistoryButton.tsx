import React, { useState, useEffect, useRef } from 'react';
import { Creation } from '../../lib/types';
import { InteractionsEventBus, CardChangedEvent } from '../../lib/InteractionsEventBus';
import playCardIcon from '../../assets/icons/play-cards.svg';
import './HistoryButton.css';

export interface HistoryButtonProps {
  creation: Creation;
  interactionsEventBus?: InteractionsEventBus;
  currentCardIndex?: number;
  onOpenHistory?: () => void;
  className?: string;
}

export const HistoryButton: React.FC<HistoryButtonProps> = ({
  creation,
  interactionsEventBus,
  currentCardIndex: externalCurrentCardIndex,
  onOpenHistory,
  className = '',
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);
  const tooltipTimeoutRef = useRef<number | null>(null);
  const cardChangedListenerRef = useRef<((event: CardChangedEvent) => void) | null>(null);

  // Subscribe to card changed events if event bus is provided
  useEffect(() => {
    if (!interactionsEventBus) {
      return;
    }

    const listener = (event: CardChangedEvent) => {
      const { currentCardIndex } = event.detail;
      // Show button when on second card (index === 1)
      if (currentCardIndex === 1) {
        setIsVisible(true);
        setShowTooltip(true);
        handleTooltipRemoval();
      }
    };

    cardChangedListenerRef.current = listener;
    interactionsEventBus.onCardChanged(listener);

    return () => {
      if (cardChangedListenerRef.current && interactionsEventBus) {
        interactionsEventBus.removeEventListener(
          'card-changed',
          cardChangedListenerRef.current as EventListener
        );
        cardChangedListenerRef.current = null;
      }
    };
  }, [interactionsEventBus]);

  // Handle external currentCardIndex prop
  useEffect(() => {
    if (externalCurrentCardIndex !== undefined) {
      if (externalCurrentCardIndex === 1) {
        setIsVisible(true);
        setShowTooltip(true);
        handleTooltipRemoval();
      }
    }
  }, [externalCurrentCardIndex]);

  // Update CSS variables when creation config changes
  useEffect(() => {
    if (typeof document !== 'undefined') {
      const root = document.documentElement;
      root.style.setProperty(
        '--local-history-button-size',
        `${creation.localHistoryButtonSize}px`
      );
      root.style.setProperty(
        '--local-history-button-color',
        creation.localHistoryButtonColor
      );
      root.style.setProperty(
        '--local-history-button-position',
        `${creation.localHistoryButtonPosition}px`
      );
      root.style.setProperty(
        '--local-history-button-tooltip-text-size',
        `${creation.localHistoryTooltipTextSize ?? 12}px`
      );
      root.style.setProperty(
        '--local-history-button-tooltip-text-color',
        creation.localHistoryTooltipTextColor || '#000000'
      );
      root.style.setProperty(
        '--local-history-button-tooltip-background-color',
        creation.localHistoryTooltipBackgroundColor || '#FFFFFF'
      );
    }
  }, [
    creation.localHistoryButtonSize,
    creation.localHistoryButtonColor,
    creation.localHistoryButtonPosition,
    creation.localHistoryTooltipTextSize,
    creation.localHistoryTooltipTextColor,
    creation.localHistoryTooltipBackgroundColor,
  ]);

  const handleTooltipRemoval = () => {
    if (tooltipTimeoutRef.current) {
      clearTimeout(tooltipTimeoutRef.current);
    }

    const timeout = creation.localHistoryTooltipTimeout ?? 3000;
    tooltipTimeoutRef.current = window.setTimeout(() => {
      setShowTooltip(false);
      tooltipTimeoutRef.current = null;
    }, timeout);
  };

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (tooltipTimeoutRef.current) {
        clearTimeout(tooltipTimeoutRef.current);
      }
    };
  }, []);

  const handleButtonClick = () => {
    if (onOpenHistory) {
      onOpenHistory();
    }
  };

  const getCTAText = (): string => {
    return (creation.localHistoryTooltipText ?? '').replace(/<br>/g, '\n');
  };

  // Don't render if disabled
  if (!creation.enableLocalHistory) {
    return null;
  }

  // Don't render if not visible
  if (!isVisible) {
    return null;
  }

  return (
    <button
      className={`history-button ${className}`.trim()}
      onClick={handleButtonClick}
      aria-label="Open history"
    >
      <img src={playCardIcon} alt="History" />
      {showTooltip && creation.localHistoryTooltipText && (
        <span className="history-button-tooltip">{getCTAText()}</span>
      )}
    </button>
  );
};
