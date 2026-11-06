import React from 'react';
import styles from './CardsCounter.module.css';
import { CardsCounterUIConfig } from '../../types/FeedUIConfig';
import { fontFamilyStyle, fontWeightProps, textTransformStyle } from '../../utils/fonts';

export interface CardsCounterProps {
  cardsCounterUIConfig: CardsCounterUIConfig;
  currentCardIndex: number;
  totalCards: number;
  className?: string;
}

export const CardsCounter: React.FC<CardsCounterProps> = ({
  cardsCounterUIConfig,
  currentCardIndex,
  totalCards,
  className = '',
}) => {
  const { enabled, text, textSize, fontFamily, textTransform, fontWeight } = cardsCounterUIConfig;
  // Don't render if disabled
  if (!enabled) {
    return null;
  }

  // Calculate display text
  const currentCardNumber = Math.min(currentCardIndex + 1, totalCards);
  const hasTemplate =
    cardsCounterUIConfig.text.includes('{current}') ||
    cardsCounterUIConfig.text.includes('{total}');

  let displayText: string;
  if (hasTemplate) {
    displayText = text
      .replace(/{current}/g, currentCardNumber.toString())
      .replace(/{total}/g, totalCards.toString());
  } else {
    displayText = `${text} ${currentCardNumber} / ${totalCards}`;
  }

  return (
    <div
      className={`${styles.cardsCounter} ${className}`.trim()}
      style={{ fontSize: textSize, ...fontFamilyStyle(fontFamily), ...textTransformStyle(textTransform) }}
      {...fontWeightProps(fontWeight)}
    >
      {displayText}
    </div>
  );
};
