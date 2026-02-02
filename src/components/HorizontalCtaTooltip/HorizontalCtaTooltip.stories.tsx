import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { HorizontalCtaTooltip } from './HorizontalCtaTooltip';
import { Creation, Card } from '../../lib/types';
import { InteractionsEventBus, CardChangedEvent } from '../../lib/InteractionsEventBus';

const meta: Meta<typeof HorizontalCtaTooltip> = {
  title: 'Components/HorizontalCtaTooltip',
  component: HorizontalCtaTooltip,
  parameters: {
    layout: 'padded',
  },
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof HorizontalCtaTooltip>;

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
  tooltipBottomOffset: 0,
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
const HorizontalCtaTooltipWrapper = (args: any) => {
  const [currentIndex, setCurrentIndex] = useState(args.currentCardIndex ?? 0);
  const [currentCard, setCurrentCard] = useState<Card | null>(
    args.currentCard ?? { id: '1' } as Card
  );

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
      <HorizontalCtaTooltip
        {...args}
        currentCardIndex={currentIndex}
        currentCard={currentCard}
      />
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
        <h4 style={{ margin: '0 0 8px 0' }}>Current Card Index: {currentIndex}</h4>
        <p style={{ margin: '0 0 12px 0', color: '#666', fontSize: '14px' }}>
          Tooltip shows on index 0 or if tooltipKeep is true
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
            Card 0 (Shows)
          </button>
          <button
            onClick={() => {
              setCurrentIndex(1);
              setCurrentCard({ id: '2' } as Card);
            }}
            style={{
              padding: '8px 16px',
              backgroundColor: currentIndex === 1 ? '#007bff' : '#e9ecef',
              color: currentIndex === 1 ? 'white' : '#333',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            Card 1 (Hides)
          </button>
          <button
            onClick={() => {
              setCurrentIndex(2);
              setCurrentCard({ id: '3' } as Card);
            }}
            style={{
              padding: '8px 16px',
              backgroundColor: currentIndex === 2 ? '#007bff' : '#e9ecef',
              color: currentIndex === 2 ? 'white' : '#333',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            Card 2
          </button>
        </div>
      </div>
    </div>
  );
};

export const Default: Story = {
  render: (args) => <HorizontalCtaTooltipWrapper {...args} />,
  args: {
    creation: createSampleCreation(),
    currentCardIndex: 0,
  },
};

export const CustomText: Story = {
  render: (args) => <HorizontalCtaTooltipWrapper {...args} />,
  args: {
    creation: createSampleCreation({
      tooltipText: 'Swipe left or right to continue',
    }),
    currentCardIndex: 0,
  },
};

export const MultiLineText: Story = {
  render: (args) => <HorizontalCtaTooltipWrapper {...args} />,
  args: {
    creation: createSampleCreation({
      tooltipText: 'Swipe to explore<br>More content here',
    }),
    currentCardIndex: 0,
  },
};

export const CustomColors: Story = {
  render: (args) => <HorizontalCtaTooltipWrapper {...args} />,
  args: {
    creation: createSampleCreation({
      tooltipText: 'Custom colored tooltip',
      tooltipTextColor: '#FFFFFF',
      tooltipBackgroundColor: '#007bff',
    }),
    currentCardIndex: 0,
  },
};

export const CustomSize: Story = {
  render: (args) => <HorizontalCtaTooltipWrapper {...args} />,
  args: {
    creation: createSampleCreation({
      tooltipText: 'Large text tooltip',
      tooltipTextSize: 18,
    }),
    currentCardIndex: 0,
  },
};

export const CustomBottomOffset: Story = {
  render: (args) => <HorizontalCtaTooltipWrapper {...args} />,
  args: {
    creation: createSampleCreation({
      tooltipText: 'Tooltip with custom offset',
      tooltipBottomOffset: 50,
    }),
    currentCardIndex: 0,
  },
};

export const TooltipKeep: Story = {
  render: (args) => <HorizontalCtaTooltipWrapper {...args} />,
  args: {
    creation: createSampleCreation({
      tooltipText: 'This tooltip stays visible',
      tooltipKeep: true,
    }),
    currentCardIndex: 1,
  },
};

export const WithAssetTooltips: Story = {
  render: (args) => <HorizontalCtaTooltipWrapper {...args} />,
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
  },
};

export const WithEventBus: Story = {
  render: (args) => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const eventBus = new InteractionsEventBus();

    const simulateCardChange = (index: number, cardId: string) => {
      const event = new CardChangedEvent({
        currentCard: { id: cardId } as Card,
        currentCardIndex: index,
        cards: Array.from({ length: 10 }, (_, i) => ({
          id: `${i + 1}`,
        })) as Card[],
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
        <HorizontalCtaTooltip
          {...args}
          interactionsEventBus={eventBus}
          currentCardIndex={currentIndex}
        />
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
          <h4 style={{ margin: '0 0 8px 0' }}>Current Card Index: {currentIndex}</h4>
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
                setCurrentIndex(1);
                simulateCardChange(1, '2');
              }}
              style={{
                padding: '8px 16px',
                backgroundColor: currentIndex === 1 ? '#007bff' : '#e9ecef',
                color: currentIndex === 1 ? 'white' : '#333',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
              }}
            >
              Card 1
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
      <HorizontalCtaTooltip {...args} />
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
        <p>Tooltip is hidden (currentCardIndex !== 0 and tooltipKeep is false)</p>
      </div>
    </div>
  ),
  args: {
    creation: createSampleCreation(),
    currentCardIndex: 1,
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
      <HorizontalCtaTooltip {...args} />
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
  },
};
