import React from 'react';

export interface CardsCounterProps {
  enableCardsCounter: boolean;
  cardsCounterText: string;
  currentCardIndex: number;
  totalCards: number;
  className?: string;
}

export const CardsCounter: React.FC<CardsCounterProps> = ({
  enableCardsCounter,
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

  const containerStyle: React.CSSProperties = {
    width: '100%',
    textAlign: 'left',
    fontSize: '14px',
    fontWeight: 'bold',
    color: 'white',
    textShadow: '1px 1px 2px rgba(0, 0, 0, 0.8)',
    padding: '5px 5px 5px 21px',
    pointerEvents: 'none',
    whiteSpace: 'pre-wrap',
  };

  return (
    <div
      className={`cards-counter ${className}`.trim()}
      style={containerStyle}
    >
      {displayText}
    </div>
  );
};
