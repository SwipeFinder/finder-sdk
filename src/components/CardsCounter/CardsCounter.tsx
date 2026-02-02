import React from 'react';
import './CardsCounter.css';

export interface CardsCounterProps {
  enableCardsCounter: boolean;
  cardsCounterPosition: number;
  cardsCounterText: string;
  currentCardIndex: number;
  totalCards: number;
  className?: string;
}

export const CardsCounter: React.FC<CardsCounterProps> = ({
  enableCardsCounter,
  cardsCounterPosition,
  cardsCounterText,
  currentCardIndex,
  totalCards,
  className = '',
}) => {
  // Don't render if disabled
  if (!enableCardsCounter) {
    return null;
  }

  // Calculate display text
  const currentCardNumber = Math.min(currentCardIndex + 1, totalCards);
  const hasTemplate =
    cardsCounterText.includes('{current}') ||
    cardsCounterText.includes('{total}');

  let displayText: string;
  if (hasTemplate) {
    displayText = cardsCounterText
      .replace(/{current}/g, currentCardNumber.toString())
      .replace(/{total}/g, totalCards.toString());
  } else {
    displayText = `${cardsCounterText} ${currentCardNumber} / ${totalCards}`;
  }

  return (
    <div
      className={`cards-counter ${className}`.trim()}
      style={{
        bottom: `${cardsCounterPosition}px`,
        display: enableCardsCounter ? 'block' : 'none',
      }}
    >
      {displayText}
    </div>
  );
};
