import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { CardsCounter, CardsCounterProps } from './CardsCounter';
import { Positioned } from '../Positioned/Positioned';
import { CardsCounterUIConfig } from '../../types/FeedUIConfig';
import { defaultCardsCounterUIConfig } from '../../../storybook/fixtures';

const meta: Meta<typeof CardsCounter> = {
  title: 'Components/CardsCounter',
  component: CardsCounter,
  parameters: {
    layout: 'padded',
  },
  tags: ['autodocs'],
  argTypes: {
    // Hide the main config object from controls - we'll use individual properties
    cardsCounterUIConfig: {
      table: {
        disable: true,
      },
    },
    // Cards Counter UI Config controls
    cardsCounterEnabled: {
      name: 'Cards Counter: Enabled',
      control: 'boolean',
      defaultValue: true,
      table: {
        category: 'Cards Counter Config',
      },
    },
    cardsCounterText: {
      name: 'Cards Counter: Text',
      control: 'text',
      defaultValue: 'Card',
      table: {
        category: 'Cards Counter Config',
      },
    },
    cardsCounterTextSize: {
      name: 'Cards Counter: Text Size',
      control: 'number',
      defaultValue: 16,
      table: {
        category: 'Cards Counter Config',
      },
    },
    cardsCounterPositionBottom: {
      name: 'Cards Counter: Position Bottom (%)',
      control: { type: 'number', min: 0, max: 100, step: 1 },
      defaultValue: 10,
      table: {
        category: 'Cards Counter Config',
      },
    },
    cardsCounterPositionLeft: {
      name: 'Cards Counter: Position Left (%)',
      control: { type: 'number', min: 0, max: 100, step: 1 },
      defaultValue: 10,
      table: {
        category: 'Cards Counter Config',
      },
    },
  } as any,
};

export default meta;
type Story = StoryObj<typeof CardsCounter>;

// Extended args type to include custom control properties
type ExtendedCardsCounterArgs = CardsCounterProps & {
  cardsCounterEnabled?: boolean;
  cardsCounterText?: string;
  cardsCounterTextSize?: number;
  cardsCounterPositionBottom?: number;
  cardsCounterPositionLeft?: number;
};


const storyDefaultCardsCounterUIConfig: CardsCounterUIConfig = {
  ...defaultCardsCounterUIConfig,
  text: 'Card',
  textSize: 16,
  positionBottom: 10,
  positionLeft: 10,
};

// Wrapper component for interactive stories
const CardsCounterWrapper = (args: ExtendedCardsCounterArgs) => {
  // Build cardsCounterUIConfig from individual args or use provided config
  const cardsCounterUIConfig: CardsCounterUIConfig = args.cardsCounterUIConfig || {
    enabled: args.cardsCounterEnabled ?? storyDefaultCardsCounterUIConfig.enabled,
    text: args.cardsCounterText ?? storyDefaultCardsCounterUIConfig.text,
    textSize: args.cardsCounterTextSize ?? storyDefaultCardsCounterUIConfig.textSize,
    positionBottom: args.cardsCounterPositionBottom ?? storyDefaultCardsCounterUIConfig.positionBottom,
    positionLeft: args.cardsCounterPositionLeft ?? storyDefaultCardsCounterUIConfig.positionLeft,
  };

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
      {cardsCounterUIConfig.enabled && (
        <Positioned
          x={`${cardsCounterUIConfig.positionLeft}%`}
          y={`${100 - cardsCounterUIConfig.positionBottom}%`}
          centered
          zIndex={100}
        >
          <CardsCounter
            cardsCounterUIConfig={cardsCounterUIConfig}
            currentCardIndex={currentIndex}
            totalCards={totalCards}
            className={args.className}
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
    cardsCounterEnabled: true,
    cardsCounterText: 'Card',
    cardsCounterTextSize: 16,
    cardsCounterPositionBottom: 10,
    cardsCounterPositionLeft: 10,
    currentCardIndex: 0,
    totalCards: 10,
  } as any,
};

export const WithTemplate: Story = {
  render: (args) => <CardsCounterWrapper {...args} />,
  args: {
    cardsCounterEnabled: true,
    cardsCounterText: '{current} of {total}',
    cardsCounterTextSize: 16,
    cardsCounterPositionBottom: 10,
    cardsCounterPositionLeft: 10,
    currentCardIndex: 3,
    totalCards: 10,
  } as any,
};

export const CustomText: Story = {
  render: (args) => <CardsCounterWrapper {...args} />,
  args: {
    cardsCounterEnabled: true,
    cardsCounterText: 'Progress:',
    cardsCounterTextSize: 16,
    cardsCounterPositionBottom: 10,
    cardsCounterPositionLeft: 10,
    currentCardIndex: 5,
    totalCards: 20,
  } as any,
};

export const FirstCard: Story = {
  render: (args) => <CardsCounterWrapper {...args} />,
  args: {
    cardsCounterEnabled: true,
    cardsCounterText: 'Card',
    cardsCounterTextSize: 16,
    cardsCounterPositionBottom: 10,
    cardsCounterPositionLeft: 10,
    currentCardIndex: 0,
    totalCards: 10,
  } as any,
};

export const LastCard: Story = {
  render: (args) => <CardsCounterWrapper {...args} />,
  args: {
    cardsCounterEnabled: true,
    cardsCounterText: 'Card',
    cardsCounterTextSize: 16,
    cardsCounterPositionBottom: 10,
    cardsCounterPositionLeft: 10,
    currentCardIndex: 9,
    totalCards: 10,
  } as any,
};

export const MiddleCard: Story = {
  render: (args) => <CardsCounterWrapper {...args} />,
  args: {
    cardsCounterEnabled: true,
    cardsCounterText: 'Card',
    cardsCounterTextSize: 16,
    cardsCounterPositionBottom: 10,
    cardsCounterPositionLeft: 10,
    currentCardIndex: 5,
    totalCards: 10,
  } as any,
};

export const CustomPosition: Story = {
  render: (args) => <CardsCounterWrapper {...args} />,
  args: {
    cardsCounterEnabled: true,
    cardsCounterText: 'Card',
    cardsCounterTextSize: 16,
    cardsCounterPositionBottom: 20,
    cardsCounterPositionLeft: 50,
    currentCardIndex: 3,
    totalCards: 10,
  } as any,
};

export const Disabled: Story = {
  render: (args: ExtendedCardsCounterArgs) => {
    const cardsCounterUIConfig: CardsCounterUIConfig = args.cardsCounterUIConfig || {
      enabled: args.cardsCounterEnabled ?? false,
      text: args.cardsCounterText ?? storyDefaultCardsCounterUIConfig.text,
      textSize: args.cardsCounterTextSize ?? storyDefaultCardsCounterUIConfig.textSize,
      positionBottom: args.cardsCounterPositionBottom ?? storyDefaultCardsCounterUIConfig.positionBottom,
      positionLeft: args.cardsCounterPositionLeft ?? storyDefaultCardsCounterUIConfig.positionLeft,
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
        <Positioned x="0%" y="90%" centered zIndex={100}>
          <CardsCounter
            cardsCounterUIConfig={cardsCounterUIConfig}
            currentCardIndex={args.currentCardIndex ?? 3}
            totalCards={args.totalCards ?? 10}
            className={args.className}
          />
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
          <p>Counter is disabled (enabled: false)</p>
        </div>
      </div>
    );
  },
  args: {
    cardsCounterEnabled: false,
    cardsCounterText: 'Card',
    cardsCounterTextSize: 16,
    cardsCounterPositionBottom: 10,
    cardsCounterPositionLeft: 10,
    currentCardIndex: 3,
    totalCards: 10,
  } as any,
};
