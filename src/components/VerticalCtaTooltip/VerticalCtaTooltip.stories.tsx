import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { VerticalCtaTooltip } from './VerticalCtaTooltip';
import { Creation, Card } from '../../lib/types';
import { InteractionsEventBus, CardChangedEvent } from '../../lib/InteractionsEventBus';

const meta: Meta<typeof VerticalCtaTooltip> = {
  title: 'Components/VerticalCtaTooltip',
  component: VerticalCtaTooltip,
  parameters: {
    layout: 'padded',
  },
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof VerticalCtaTooltip>;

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
  tooltipText: 'Swipe to explore',
  tooltipTextColor: '#333333',
  tooltipTextSize: 14,
  tooltipBackgroundColor: '#FFFFFF',
  tooltipKeep: false,
  localHistoryButtonColor: '#415c77',
  localHistoryButtonSize: 40,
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
  filtersPosition: 100,
  texts: {
    _id: '1',
  },
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  __v: 0,
  ...overrides,
});

// Wrapper component for interactive stories
const VerticalCtaTooltipWrapper = (args: any) => {
  const [currentIndex, setCurrentIndex] = useState(args.currentCardIndex ?? 0);
  const [currentCard, setCurrentCard] = useState<Card | null>(
    args.currentCard ?? { id: '1' } as Card
  );
  const totalCards = args.totalCards ?? 10;

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '600px',
        backgroundColor: '#1a1a1a',
        backgroundImage:
          'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        borderRadius: '8px',
        overflow: 'hidden',
      }}
    >
      {/* Mock button container for arrow positioning */}
      <div
        id={args.buttonContainerId || 'buttonsContainer'}
        style={{
          position: 'absolute',
          bottom: '50px',
          right: '20px',
          width: '200px',
          height: '60px',
          backgroundColor: 'rgba(255, 255, 255, 0.2)',
          borderRadius: '8px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <VerticalCtaTooltip
          {...args}
          currentCardIndex={currentIndex}
          currentCard={currentCard}
          totalCards={totalCards}
        />
        <span style={{ color: 'white', fontSize: '12px' }}>Button Container</span>
      </div>
      
      <div
        style={{
          position: 'absolute',
          top: '20px',
          left: '20px',
          right: '20px',
          padding: '16px',
          backgroundColor: 'rgba(255, 255, 255, 0.9)',
          borderRadius: '8px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        }}
      >
        <h4 style={{ margin: '0 0 8px 0' }}>
          Current Card: {currentIndex} / {totalCards - 1}
        </h4>
        <p style={{ margin: '0 0 12px 0', color: '#666', fontSize: '14px' }}>
          Tooltip hides on last card (index {totalCards})
        </p>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            onClick={() => {
              setCurrentIndex(0);
              setCurrentCard({ id: '1' } as Card);
            }}
            style={{
              padding: '8px 16px',
              backgroundColor: currentIndex === 0 ? '#007bff' : '#e9ecef',
              color: currentIndex === 0 ? 'white' : '#333',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            Card 0
          </button>
          <button
            onClick={() => {
              setCurrentIndex(5);
              setCurrentCard({ id: '6' } as Card);
            }}
            style={{
              padding: '8px 16px',
              backgroundColor: currentIndex === 5 ? '#007bff' : '#e9ecef',
              color: currentIndex === 5 ? 'white' : '#333',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            Card 5
          </button>
          <button
            onClick={() => {
              setCurrentIndex(9);
              setCurrentCard({ id: '10' } as Card);
            }}
            style={{
              padding: '8px 16px',
              backgroundColor: currentIndex === 9 ? '#007bff' : '#e9ecef',
              color: currentIndex === 9 ? 'white' : '#333',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            Card 9 (Last)
          </button>
          <button
            onClick={() => {
              setCurrentIndex(10);
              setCurrentCard({ id: '11' } as Card);
            }}
            style={{
              padding: '8px 16px',
              backgroundColor: currentIndex === 10 ? '#007bff' : '#e9ecef',
              color: currentIndex === 10 ? 'white' : '#333',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            Card 10 (Hidden)
          </button>
        </div>
      </div>
    </div>
  );
};

export const Default: Story = {
  render: (args) => <VerticalCtaTooltipWrapper {...args} />,
  args: {
    creation: createSampleCreation(),
    currentCardIndex: 0,
    totalCards: 10,
  },
};

export const CustomText: Story = {
  render: (args) => <VerticalCtaTooltipWrapper {...args} />,
  args: {
    creation: createSampleCreation({
      tooltipText: 'Swipe up or down',
    }),
    currentCardIndex: 0,
    totalCards: 10,
  },
};

export const MultiLineText: Story = {
  render: (args) => <VerticalCtaTooltipWrapper {...args} />,
  args: {
    creation: createSampleCreation({
      tooltipText: 'Swipe to explore<br>More content here',
    }),
    currentCardIndex: 0,
    totalCards: 10,
  },
};

export const CustomColors: Story = {
  render: (args) => <VerticalCtaTooltipWrapper {...args} />,
  args: {
    creation: createSampleCreation({
      tooltipText: 'Custom colored tooltip',
      tooltipTextColor: '#FFFFFF',
      tooltipBackgroundColor: '#007bff',
    }),
    currentCardIndex: 0,
    totalCards: 10,
  },
};

export const CustomSize: Story = {
  render: (args) => <VerticalCtaTooltipWrapper {...args} />,
  args: {
    creation: createSampleCreation({
      tooltipText: 'Large text tooltip',
      tooltipTextSize: 18,
    }),
    currentCardIndex: 0,
    totalCards: 10,
  },
};

export const TooltipKeep: Story = {
  render: (args) => <VerticalCtaTooltipWrapper {...args} />,
  args: {
    creation: createSampleCreation({
      tooltipText: 'This tooltip stays visible',
      tooltipKeep: true,
    }),
    currentCardIndex: 1,
    totalCards: 10,
  },
};

export const WithAssetTooltips: Story = {
  render: (args) => <VerticalCtaTooltipWrapper {...args} />,
  args: {
    creation: createSampleCreation({
      tooltipText: 'Default tooltip',
      assetTooltips: {
        '1': {
          text: 'Card 1 specific tooltip',
          textColor: '#FFFFFF',
          backgroundColor: '#ff6b6b',
          textSize: 16,
          bottomOffset: 20,
          enabled: true,
        },
        '2': {
          text: 'Card 2 specific tooltip',
          textColor: '#000000',
          backgroundColor: '#4CAF50',
          textSize: 14,
          bottomOffset: 30,
          enabled: true,
        },
      },
    }),
    currentCardIndex: 0,
    currentCard: { id: '1' } as Card,
    totalCards: 10,
  },
};

export const LastCardHidden: Story = {
  render: (args) => <VerticalCtaTooltipWrapper {...args} />,
  args: {
    creation: createSampleCreation({
      tooltipText: 'This should be hidden',
    }),
    currentCardIndex: 10,
    totalCards: 10,
  },
};

export const WithEventBus: Story = {
  render: (args) => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [totalCards, setTotalCards] = useState(10);
    const eventBus = new InteractionsEventBus();

    const simulateCardChange = (index: number, cardId: string) => {
      const cards = Array.from({ length: 10 }, (_, i) => ({
        id: `${i + 1}`,
      })) as Card[];
      
      const event = new CardChangedEvent({
        currentCard: { id: cardId } as Card,
        currentCardIndex: index,
        cards,
      });
      eventBus.dispatchCardChanged(event.detail);
    };

    return (
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '600px',
          backgroundColor: '#1a1a1a',
          backgroundImage:
            'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          borderRadius: '8px',
          overflow: 'hidden',
        }}
      >
        {/* Mock button container */}
        <div
          id="buttonsContainer"
          style={{
            position: 'absolute',
            bottom: '50px',
            right: '20px',
            width: '200px',
            height: '60px',
            backgroundColor: 'rgba(255, 255, 255, 0.2)',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <VerticalCtaTooltip
            {...args}
            interactionsEventBus={eventBus}
            currentCardIndex={currentIndex}
            totalCards={totalCards}
          />
          <span style={{ color: 'white', fontSize: '12px' }}>Button Container</span>
        </div>
        
        <div
          style={{
            position: 'absolute',
            top: '20px',
            left: '20px',
            right: '20px',
            padding: '16px',
            backgroundColor: 'rgba(255, 255, 255, 0.9)',
            borderRadius: '8px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          }}
        >
          <h4 style={{ margin: '0 0 8px 0' }}>
            Current Card: {currentIndex} / {totalCards - 1}
          </h4>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button
              onClick={() => {
                setCurrentIndex(0);
                simulateCardChange(0, '1');
              }}
              style={{
                padding: '8px 16px',
                backgroundColor: currentIndex === 0 ? '#007bff' : '#e9ecef',
                color: currentIndex === 0 ? 'white' : '#333',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
              }}
            >
              Card 0
            </button>
            <button
              onClick={() => {
                setCurrentIndex(5);
                simulateCardChange(5, '6');
              }}
              style={{
                padding: '8px 16px',
                backgroundColor: currentIndex === 5 ? '#007bff' : '#e9ecef',
                color: currentIndex === 5 ? 'white' : '#333',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
              }}
            >
              Card 5
            </button>
            <button
              onClick={() => {
                setCurrentIndex(10);
                simulateCardChange(10, '11');
              }}
              style={{
                padding: '8px 16px',
                backgroundColor: currentIndex === 10 ? '#007bff' : '#e9ecef',
                color: currentIndex === 10 ? 'white' : '#333',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
              }}
            >
              Card 10 (Hidden)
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

export const Hidden: Story = {
  render: (args) => (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '600px',
        backgroundColor: '#1a1a1a',
        backgroundImage:
          'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        borderRadius: '8px',
        overflow: 'hidden',
      }}
    >
      <div
        id="buttonsContainer"
        style={{
          position: 'absolute',
          bottom: '50px',
          right: '20px',
          width: '200px',
          height: '60px',
          backgroundColor: 'rgba(255, 255, 255, 0.2)',
          borderRadius: '8px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <VerticalCtaTooltip {...args} />
        <span style={{ color: 'white', fontSize: '12px' }}>Button Container</span>
      </div>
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
        <p>Tooltip is hidden (last card or no text)</p>
      </div>
    </div>
  ),
  args: {
    creation: createSampleCreation(),
    currentCardIndex: 10,
    totalCards: 10,
  },
};

export const NoText: Story = {
  render: (args) => (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '600px',
        backgroundColor: '#1a1a1a',
        backgroundImage:
          'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        borderRadius: '8px',
        overflow: 'hidden',
      }}
    >
      <div
        id="buttonsContainer"
        style={{
          position: 'absolute',
          bottom: '50px',
          right: '20px',
          width: '200px',
          height: '60px',
          backgroundColor: 'rgba(255, 255, 255, 0.2)',
          borderRadius: '8px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <VerticalCtaTooltip {...args} />
        <span style={{ color: 'white', fontSize: '12px' }}>Button Container</span>
      </div>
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
        <p>Tooltip has no text (not rendered)</p>
      </div>
    </div>
  ),
  args: {
    creation: createSampleCreation({
      tooltipText: '',
    }),
    currentCardIndex: 0,
    totalCards: 10,
  },
};
