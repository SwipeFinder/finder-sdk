import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { CardsCounter } from '../../src/components/CardsCounter/CardsCounter';
import type { CardsCounterUIConfig } from '../../src/types/FeedUIConfig';

const config = (overrides: Partial<CardsCounterUIConfig> = {}): CardsCounterUIConfig =>
  ({ enabled: true, text: 'Card', textSize: 12, positionBottom: 20, positionLeft: 50, ...overrides }) as CardsCounterUIConfig;

describe('CardsCounter', () => {
  it('renders nothing when disabled', () => {
    const { container } = render(
      <CardsCounter cardsCounterUIConfig={config({ enabled: false })} currentCardIndex={0} totalCards={5} />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it('appends "current / total" to plain text', () => {
    render(<CardsCounter cardsCounterUIConfig={config()} currentCardIndex={1} totalCards={5} />);
    expect(screen.getByText('Card 2 / 5')).toBeInTheDocument();
  });

  it('fills {current} and {total} placeholders', () => {
    render(
      <CardsCounter
        cardsCounterUIConfig={config({ text: '{current} of {total} ({current})' })}
        currentCardIndex={0}
        totalCards={3}
      />,
    );
    expect(screen.getByText('1 of 3 (1)')).toBeInTheDocument();
  });

  it('never shows a current number above the total', () => {
    render(<CardsCounter cardsCounterUIConfig={config()} currentCardIndex={10} totalCards={3} />);
    expect(screen.getByText('Card 3 / 3')).toBeInTheDocument();
  });

  it('applies typography settings', () => {
    render(
      <CardsCounter
        cardsCounterUIConfig={config({ textSize: 18, fontFamily: 'Arial', textTransform: 'uppercase', fontWeight: 'bold' })}
        currentCardIndex={0}
        totalCards={1}
      />,
    );
    const el = screen.getByText('Card 1 / 1');
    expect(el).toHaveStyle({ fontSize: '18px', textTransform: 'uppercase' });
    expect(el).toHaveAttribute('data-sf-weight', 'bold');
  });
});
