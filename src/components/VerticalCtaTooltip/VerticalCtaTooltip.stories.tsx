import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { VerticalCtaTooltip } from './VerticalCtaTooltip';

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

// Wrapper component for interactive stories
const VerticalCtaTooltipWrapper = (args: any) => {
  const [currentIndex, setCurrentIndex] = useState(args.currentCardIndex ?? 0);
  const [currentCardId, setCurrentCardId] = useState<string | null>(args.currentCardId ?? '1');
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
          currentCardId={currentCardId}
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
              setCurrentCardId('1');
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
              setCurrentCardId('6');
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
              setCurrentCardId('10');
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
              setCurrentCardId('11');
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
    tooltipText: 'Swipe to explore',
    tooltipTextColor: '#333333',
    tooltipTextSize: 14,
    tooltipBackgroundColor: '#FFFFFF',
    currentCardIndex: 0,
    totalCards: 10,
  },
};

export const CustomText: Story = {
  render: (args) => <VerticalCtaTooltipWrapper {...args} />,
  args: {
    tooltipText: 'Swipe up or down',
    tooltipTextColor: '#333333',
    tooltipTextSize: 14,
    tooltipBackgroundColor: '#FFFFFF',
    currentCardIndex: 0,
    totalCards: 10,
  },
};

export const MultiLineText: Story = {
  render: (args) => <VerticalCtaTooltipWrapper {...args} />,
  args: {
    tooltipText: 'Swipe to explore<br>More content here',
    tooltipTextColor: '#333333',
    tooltipTextSize: 14,
    tooltipBackgroundColor: '#FFFFFF',
    currentCardIndex: 0,
    totalCards: 10,
  },
};

export const CustomColors: Story = {
  render: (args) => <VerticalCtaTooltipWrapper {...args} />,
  args: {
    tooltipText: 'Custom colored tooltip',
    tooltipTextColor: '#FFFFFF',
    tooltipBackgroundColor: '#007bff',
    tooltipTextSize: 14,
    currentCardIndex: 0,
    totalCards: 10,
  },
};

export const CustomSize: Story = {
  render: (args) => <VerticalCtaTooltipWrapper {...args} />,
  args: {
    tooltipText: 'Large text tooltip',
    tooltipTextSize: 18,
    tooltipTextColor: '#333333',
    tooltipBackgroundColor: '#FFFFFF',
    currentCardIndex: 0,
    totalCards: 10,
  },
};

export const TooltipKeep: Story = {
  render: (args) => <VerticalCtaTooltipWrapper {...args} />,
  args: {
    tooltipText: 'This tooltip stays visible',
    tooltipKeep: true,
    tooltipTextColor: '#333333',
    tooltipTextSize: 14,
    tooltipBackgroundColor: '#FFFFFF',
    currentCardIndex: 1,
    totalCards: 10,
  },
};

export const WithAssetTooltips: Story = {
  render: (args) => <VerticalCtaTooltipWrapper {...args} />,
  args: {
    tooltipText: 'Default tooltip',
    tooltipTextColor: '#333333',
    tooltipTextSize: 14,
    tooltipBackgroundColor: '#FFFFFF',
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
    currentCardIndex: 0,
    currentCardId: '1',
    totalCards: 10,
  },
};

export const LastCardHidden: Story = {
  render: (args) => <VerticalCtaTooltipWrapper {...args} />,
  args: {
    tooltipText: 'This should be hidden',
    tooltipTextColor: '#333333',
    tooltipTextSize: 14,
    tooltipBackgroundColor: '#FFFFFF',
    currentCardIndex: 10,
    totalCards: 10,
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
    tooltipText: 'Swipe to explore',
    tooltipTextColor: '#333333',
    tooltipTextSize: 14,
    tooltipBackgroundColor: '#FFFFFF',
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
    tooltipText: '',
    tooltipTextColor: '#333333',
    tooltipTextSize: 14,
    tooltipBackgroundColor: '#FFFFFF',
    currentCardIndex: 0,
    totalCards: 10,
  },
};
