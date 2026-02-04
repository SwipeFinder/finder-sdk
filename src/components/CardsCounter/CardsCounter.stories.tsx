import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { CardsCounter } from './CardsCounter';
import { Positioned } from '../Positioned/Positioned';

const meta: Meta<typeof CardsCounter> = {
  title: 'Components/CardsCounter',
  component: CardsCounter,
  parameters: {
    layout: 'padded',
  },
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof CardsCounter>;


// Wrapper component for interactive stories
const CardsCounterWrapper = (args: any) => {
  const [currentIndex, setCurrentIndex] = useState(args.currentCardIndex ?? 0);
  const totalCards = args.totalCards ?? 10;
  const cardsCounterPosition = args.cardsCounterPosition ?? 10;
  const cardsCounterLeftPosition = args.cardsCounterLeftPosition ?? 10;

  // Extract only CardsCounter props (exclude positioning props)
  const { cardsCounterPosition: _, cardsCounterLeftPosition: __, ...cardsCounterProps } = args;

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '400px',
        backgroundColor: '#1a1a1a',
        backgroundImage:
          'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        borderRadius: '8px',
        overflow: 'hidden',
      }}
    >
      {args.enableCardsCounter && (
        <Positioned
          x={`${cardsCounterLeftPosition}%`}
          y={`${100 - cardsCounterPosition}%`}
          centered
          zIndex={100}
        >
          <CardsCounter
            {...cardsCounterProps}
            currentCardIndex={currentIndex}
            totalCards={totalCards}
          />
        </Positioned>
      )}
      <div
        style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          textAlign: 'center',
          color: 'white',
        }}
      >
        <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
          <button
            onClick={() => setCurrentIndex(Math.max(0, currentIndex - 1))}
            style={{
              padding: '8px 16px',
              backgroundColor: 'rgba(255, 255, 255, 0.2)',
              color: 'white',
              border: '1px solid white',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            Previous
          </button>
          <button
            onClick={() =>
              setCurrentIndex(Math.min(totalCards - 1, currentIndex + 1))
            }
            style={{
              padding: '8px 16px',
              backgroundColor: 'rgba(255, 255, 255, 0.2)',
              color: 'white',
              border: '1px solid white',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
};

export const Default: Story = {
  render: (args) => <CardsCounterWrapper {...args} />,
  args: {
    enableCardsCounter: true,
    cardsCounterPosition: 10,
    cardsCounterLeftPosition: 10,
    cardsCounterText: 'Card',
    currentCardIndex: 0,
    totalCards: 10,
  } as any,
};

export const WithTemplate: Story = {
  render: (args) => <CardsCounterWrapper {...args} />,
  args: {
    enableCardsCounter: true,
    cardsCounterPosition: 10,
    cardsCounterLeftPosition: 10,
    cardsCounterText: '{current} of {total}',
    currentCardIndex: 3,
    totalCards: 10,
  } as any,
};

export const CustomText: Story = {
  render: (args) => <CardsCounterWrapper {...args} />,
  args: {
    enableCardsCounter: true,
    cardsCounterPosition: 10,
    cardsCounterLeftPosition: 10,
    cardsCounterText: 'Progress:',
    currentCardIndex: 5,
    totalCards: 20,
  } as any,
};

export const FirstCard: Story = {
  render: (args) => <CardsCounterWrapper {...args} />,
  args: {
    enableCardsCounter: true,
    cardsCounterPosition: 10,
    cardsCounterLeftPosition: 10,
    cardsCounterText: 'Card',
    currentCardIndex: 0,
    totalCards: 10,
  } as any,
};

export const LastCard: Story = {
  render: (args) => <CardsCounterWrapper {...args} />,
  args: {
    enableCardsCounter: true,
    cardsCounterPosition: 10,
    cardsCounterLeftPosition: 10,
    cardsCounterText: 'Card',
    currentCardIndex: 9,
    totalCards: 10,
  } as any,
};

export const MiddleCard: Story = {
  render: (args) => <CardsCounterWrapper {...args} />,
  args: {
    enableCardsCounter: true,
    cardsCounterPosition: 10,
    cardsCounterLeftPosition: 10,
    cardsCounterText: 'Card',
    currentCardIndex: 5,
    totalCards: 10,
  } as any,
};

export const CustomPosition: Story = {
  render: (args) => <CardsCounterWrapper {...args} />,
  args: {
    enableCardsCounter: true,
    cardsCounterPosition: 20,
    cardsCounterLeftPosition: 50,
    cardsCounterText: 'Card',
    currentCardIndex: 3,
    totalCards: 10,
  } as any,
};

export const Disabled: Story = {
  render: (args) => (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '400px',
        backgroundColor: '#1a1a1a',
        backgroundImage:
          'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        borderRadius: '8px',
        overflow: 'hidden',
      }}
    >
      <Positioned x="0%" y="90%" centered zIndex={100}>
        <CardsCounter {...args} />
      </Positioned>
      <div
        style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          textAlign: 'center',
          color: 'white',
        }}
      >
        <p>Counter is disabled (enableCardsCounter: false)</p>
      </div>
    </div>
  ),
  args: {
    enableCardsCounter: false,
    cardsCounterText: 'Card',
    currentCardIndex: 3,
    totalCards: 10,
  },
};
