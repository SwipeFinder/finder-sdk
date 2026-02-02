import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { HistoryButton } from './HistoryButton';
import { Creation } from '../../lib/types';
import { InteractionsEventBus, CardChangedEvent } from '../../lib/InteractionsEventBus';

const meta: Meta<typeof HistoryButton> = {
  title: 'Components/HistoryButton',
  component: HistoryButton,
  parameters: {
    layout: 'padded',
  },
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof HistoryButton>;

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
  localHistoryButtonColor: '#415c77',
  localHistoryButtonSize: 40,
  localHistoryButtonPosition: 20,
  localHistoryTooltipText: 'View your swipe history',
  localHistoryTooltipTimeout: 3000,
  localHistoryTooltipTextSize: 12,
  localHistoryTooltipTextColor: '#000000',
  localHistoryTooltipBackgroundColor: '#FFFFFF',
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
const HistoryButtonWrapper = (args: any) => {
  const [currentIndex, setCurrentIndex] = useState(args.currentCardIndex ?? 0);

  const handleOpenHistory = () => {
    console.log('History button clicked!');
    alert('History drawer would open here');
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
      <HistoryButton
        {...args}
        currentCardIndex={currentIndex}
        onOpenHistory={handleOpenHistory}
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
          Button appears when index === 1
        </p>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            onClick={() => setCurrentIndex(0)}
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
            onClick={() => setCurrentIndex(1)}
            style={{
              padding: '8px 16px',
              backgroundColor: currentIndex === 1 ? '#007bff' : '#e9ecef',
              color: currentIndex === 1 ? 'white' : '#333',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            Card 1 (Shows Button)
          </button>
          <button
            onClick={() => setCurrentIndex(2)}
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
  render: (args) => <HistoryButtonWrapper {...args} />,
  args: {
    creation: createSampleCreation(),
    currentCardIndex: 1,
  },
};

export const WithTooltip: Story = {
  render: (args) => <HistoryButtonWrapper {...args} />,
  args: {
    creation: createSampleCreation({
      localHistoryTooltipText: 'View your swipe history',
      localHistoryTooltipTimeout: 5000,
    }),
    currentCardIndex: 1,
  },
};

export const CustomTooltipText: Story = {
  render: (args) => <HistoryButtonWrapper {...args} />,
  args: {
    creation: createSampleCreation({
      localHistoryTooltipText: 'Tap to see<br>your history',
      localHistoryTooltipTimeout: 4000,
    }),
    currentCardIndex: 1,
  },
};

export const CustomSize: Story = {
  render: (args) => <HistoryButtonWrapper {...args} />,
  args: {
    creation: createSampleCreation({
      localHistoryButtonSize: 60,
      localHistoryTooltipText: 'Large button',
    }),
    currentCardIndex: 1,
  },
};

export const CustomColor: Story = {
  render: (args) => <HistoryButtonWrapper {...args} />,
  args: {
    creation: createSampleCreation({
      localHistoryButtonColor: '#ff6b6b',
      localHistoryTooltipText: 'Red button',
    }),
    currentCardIndex: 1,
  },
};

export const CustomPosition: Story = {
  render: (args) => <HistoryButtonWrapper {...args} />,
  args: {
    creation: createSampleCreation({
      localHistoryButtonPosition: 50,
      localHistoryTooltipText: 'Higher position',
    }),
    currentCardIndex: 1,
  },
};

export const CustomTooltipStyle: Story = {
  render: (args) => <HistoryButtonWrapper {...args} />,
  args: {
    creation: createSampleCreation({
      localHistoryTooltipText: 'Custom styled tooltip',
      localHistoryTooltipTextSize: 14,
      localHistoryTooltipTextColor: '#ffffff',
      localHistoryTooltipBackgroundColor: '#333333',
    }),
    currentCardIndex: 1,
  },
};

export const LongTooltipText: Story = {
  render: (args) => <HistoryButtonWrapper {...args} />,
  args: {
    creation: createSampleCreation({
      localHistoryTooltipText: 'This is a longer tooltip text that demonstrates how the component handles multiple lines of text',
      localHistoryTooltipTimeout: 5000,
    }),
    currentCardIndex: 1,
  },
};

export const WithEventBus: Story = {
  render: (args) => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const eventBus = new InteractionsEventBus();

    const simulateCardChange = (index: number) => {
      const event = new CardChangedEvent({
        currentCard: { id: `${index}` } as any,
        currentCardIndex: index,
        cards: Array.from({ length: 10 }, (_, i) => ({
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
          height: '600px',
          backgroundColor: '#1a1a1a',
          backgroundImage:
            'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          borderRadius: '8px',
          overflow: 'hidden',
        }}
      >
        <HistoryButton
          {...args}
          interactionsEventBus={eventBus}
          currentCardIndex={currentIndex}
          onOpenHistory={() => alert('History drawer would open here')}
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
            Button appears when index === 1 (via EventBus)
          </p>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              onClick={() => {
                setCurrentIndex(0);
                simulateCardChange(0);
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
                simulateCardChange(1);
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
              Card 1 (Shows Button)
            </button>
            <button
              onClick={() => {
                setCurrentIndex(2);
                simulateCardChange(2);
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
      <HistoryButton {...args} />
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
        <p>Button is hidden (currentCardIndex !== 1)</p>
      </div>
    </div>
  ),
  args: {
    creation: createSampleCreation(),
    currentCardIndex: 0,
  },
};

export const Disabled: Story = {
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
      <HistoryButton {...args} />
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
        <p>History button is disabled (enableLocalHistory: false)</p>
      </div>
    </div>
  ),
  args: {
    creation: createSampleCreation({
      enableLocalHistory: false,
    }),
    currentCardIndex: 1,
  },
};
