import React, { useState, useEffect, useRef } from 'react';
import { Creation } from '../../lib/types';
import { InteractionsEventBus, CardChangedEvent } from '../../lib/InteractionsEventBus';
import './CardsCounter.css';

export interface CardsCounterProps {
  creation: Creation;
  interactionsEventBus?: InteractionsEventBus;
  currentCardIndex?: number;
  totalCards?: number;
  className?: string;
}

export const CardsCounter: React.FC<CardsCounterProps> = ({
  creation,
  interactionsEventBus,
  currentCardIndex: externalCurrentCardIndex,
  totalCards: externalTotalCards,
  className = '',
}) => {
  const [currentCardIndex, setCurrentCardIndex] = useState(externalCurrentCardIndex ?? 0);
  const [totalCards, setTotalCards] = useState(externalTotalCards ?? 0);
  const cardChangedListenerRef = useRef<((event: CardChangedEvent) => void) | null>(null);

  // Subscribe to card changed events if event bus is provided
  useEffect(() => {
    if (!interactionsEventBus) {
      return;
    }

    const listener = (event: CardChangedEvent) => {
      const { currentCardIndex: newIndex, cards } = event.detail;
      setTotalCards(cards.length);
      setCurrentCardIndex(newIndex);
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

  // Update from external props if provided
  useEffect(() => {
    if (externalCurrentCardIndex !== undefined) {
      setCurrentCardIndex(externalCurrentCardIndex);
    }
  }, [externalCurrentCardIndex]);

  useEffect(() => {
    if (externalTotalCards !== undefined) {
      setTotalCards(externalTotalCards);
    }
  }, [externalTotalCards]);

  // Update CSS variables when creation config changes
  useEffect(() => {
    if (typeof document !== 'undefined') {
      const root = document.documentElement;
      root.style.setProperty(
        '--cards-counter-position',
        `${creation.cardsCounterPosition}px`
      );
      root.style.setProperty(
        '--enable-cards-counter',
        creation.enableCardsCounter ? 'block' : 'none'
      );
    }
  }, [creation.cardsCounterPosition, creation.enableCardsCounter]);

  // Don't render if disabled
  if (!creation.enableCardsCounter) {
    return null;
  }

  // Calculate display text
  const currentCardNumber = Math.min(currentCardIndex + 1, totalCards);
  const hasTemplate =
    creation.cardsCounterText.includes('{current}') ||
    creation.cardsCounterText.includes('{total}');

  let displayText: string;
  if (hasTemplate) {
    displayText = creation.cardsCounterText
      .replace(/{current}/g, currentCardNumber.toString())
      .replace(/{total}/g, totalCards.toString());
  } else {
    displayText = `${creation.cardsCounterText} ${currentCardNumber} / ${totalCards}`;
  }

  return (
    <div className={`cards-counter ${className}`.trim()}>
      {displayText}
    </div>
  );
};
