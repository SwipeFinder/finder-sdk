import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { CardsCounter } from './CardsCounter';
import { Creation } from '../../lib/types';
import { InteractionsEventBus, CardChangedEvent } from '../../lib/InteractionsEventBus';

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

// Sample creation object
const createSampleCreation = (overrides?: Partial<Creation>): Creation => ({
  _id: '1',
  name: 'Sample Creation',
  type: 'swipe',
  defaultMode: 'active' as any,
  swipeOptions: {
    right: { enabled: true, label: 'Like', gesture: true },
    left: { enabled: true, label: 'Dislike', gesture: true },
    up: { enabled: true, label: 'Maybe', gesture: true },
    down: { enabled: true, label: 'Seen', gesture: true },
  },
  enableFilters: false,
  enableLocalHistory: true,
  enableSmallEmoji: false,
  size: '300x600',
  localHistoryButtonColor: '#000000',
  localHistoryButtonSize: 24,
  localHistoryButtonPosition: 20,
  enableSwiping: true,
  swipedTooltipText: 'Swiped',
  activeModeStyle: 'default',
  innerGradient: 'linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.8) 100%)',
  innerGradientColor: '#000000',
  cardButtonPosition: 20,
  cardButtonBackgroundColor: '#ff6b6b',
  cardButtonBackgroundColorTransition: '#ee5a52',
  cardButtonTextColor: '#ffffff',
  summaryTabsBackgroundColor: '#ffffff',
  summaryTabsBorderColor: '#e0e0e0',
  summaryCardItemBackgroundColor: '#f2f2f2',
  summaryCardItemTextColor: '#181818',
  summaryContentBackgroundColor: '#ffffff',
  cardButtonFontSize: 16,
  enableCardsCounter: true,
  cardsCounterPosition: 20,
  cardsCounterText: 'Card',
  endCardTitle: 'End',
  endCardType: 'default',
  cardTitleSize: 24,
  cardTitlePosition: 20,
  emojiButtonSize: 50,
  emojiButtonsVerticalPosition: 50,
  emojiButtonsHorizontalPosition: 20,
  filtersPosition: 20,
  texts: {
    _id: '1',
  },
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  __v: 0,
  ...overrides,
});

// Wrapper component for interactive stories
const CardsCounterWrapper = (args: any) => {
  const [currentIndex, setCurrentIndex] = useState(args.currentCardIndex ?? 0);
  const totalCards = args.totalCards ?? 10;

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
      <CardsCounter
        {...args}
        currentCardIndex={currentIndex}
        totalCards={totalCards}
      />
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
        <p style={{ margin: '10px 0' }}>
          Current: {currentIndex + 1} / {totalCards}
        </p>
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
    creation: createSampleCreation(),
    currentCardIndex: 0,
    totalCards: 10,
  },
};

export const WithTemplate: Story = {
  render: (args) => <CardsCounterWrapper {...args} />,
  args: {
    creation: createSampleCreation({
      cardsCounterText: '{current} of {total}',
    }),
    currentCardIndex: 3,
    totalCards: 10,
  },
};

export const CustomText: Story = {
  render: (args) => <CardsCounterWrapper {...args} />,
  args: {
    creation: createSampleCreation({
      cardsCounterText: 'Progress:',
    }),
    currentCardIndex: 5,
    totalCards: 20,
  },
};

export const FirstCard: Story = {
  render: (args) => <CardsCounterWrapper {...args} />,
  args: {
    creation: createSampleCreation(),
    currentCardIndex: 0,
    totalCards: 10,
  },
};

export const LastCard: Story = {
  render: (args) => <CardsCounterWrapper {...args} />,
  args: {
    creation: createSampleCreation(),
    currentCardIndex: 9,
    totalCards: 10,
  },
};

export const MiddleCard: Story = {
  render: (args) => <CardsCounterWrapper {...args} />,
  args: {
    creation: createSampleCreation(),
    currentCardIndex: 5,
    totalCards: 10,
  },
};

export const CustomPosition: Story = {
  render: (args) => <CardsCounterWrapper {...args} />,
  args: {
    creation: createSampleCreation({
      cardsCounterPosition: 50,
    }),
    currentCardIndex: 3,
    totalCards: 10,
  },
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
      <CardsCounter {...args} />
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
    creation: createSampleCreation({
      enableCardsCounter: false,
    }),
    currentCardIndex: 3,
    totalCards: 10,
  },
};

export const WithEventBus: Story = {
  render: (args) => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const totalCards = 10;
    const eventBus = new InteractionsEventBus();

    // Simulate card changes
    const simulateCardChange = (index: number) => {
      const event = new CardChangedEvent({
        currentCard: { id: `${index}` } as any,
        currentCardIndex: index,
        cards: Array.from({ length: totalCards }, (_, i) => ({
          id: `${i}`,
        })) as any[],
      });
      eventBus.dispatchCardChanged(event.detail);
    };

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
        <CardsCounter
          {...args}
          interactionsEventBus={eventBus}
          currentCardIndex={currentIndex}
          totalCards={totalCards}
        />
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
          <p style={{ margin: '10px 0' }}>
            Current: {currentIndex + 1} / {totalCards}
          </p>
          <div
            style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}
          >
            <button
              onClick={() => {
                const newIndex = Math.max(0, currentIndex - 1);
                setCurrentIndex(newIndex);
                simulateCardChange(newIndex);
              }}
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
              onClick={() => {
                const newIndex = Math.min(totalCards - 1, currentIndex + 1);
                setCurrentIndex(newIndex);
                simulateCardChange(newIndex);
              }}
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
  },
  args: {
    creation: createSampleCreation(),
  },
};
