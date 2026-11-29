import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { HorizontalCtaTooltip } from './HorizontalCtaTooltip';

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

// Wrapper component for interactive stories
const HorizontalCtaTooltipWrapper = (args: any) => {
  const [currentIndex, setCurrentIndex] = useState(args.currentCardIndex ?? 0);
  const [currentCardId, setCurrentCardId] = useState<string | null>(args.currentCardId ?? '1');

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
        currentCardId={currentCardId}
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
            Card 0 (Shows)
          </button>
          <button
            onClick={() => {
              setCurrentIndex(1);
              setCurrentCardId('2');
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
              setCurrentCardId('3');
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
    tooltipText: 'Swipe to explore',
    tooltipTextColor: '#333333',
    tooltipTextSize: 14,
    tooltipBackgroundColor: '#FFFFFF',
    currentCardIndex: 0,
  },
};

export const CustomText: Story = {
  render: (args) => <HorizontalCtaTooltipWrapper {...args} />,
  args: {
    tooltipText: 'Swipe left or right to continue',
    tooltipTextColor: '#333333',
    tooltipTextSize: 14,
    tooltipBackgroundColor: '#FFFFFF',
    currentCardIndex: 0,
  },
};

export const MultiLineText: Story = {
  render: (args) => <HorizontalCtaTooltipWrapper {...args} />,
  args: {
    tooltipText: 'Swipe to explore<br>More content here',
    tooltipTextColor: '#333333',
    tooltipTextSize: 14,
    tooltipBackgroundColor: '#FFFFFF',
    currentCardIndex: 0,
  },
};

export const CustomColors: Story = {
  render: (args) => <HorizontalCtaTooltipWrapper {...args} />,
  args: {
    tooltipText: 'Custom colored tooltip',
    tooltipTextColor: '#FFFFFF',
    tooltipBackgroundColor: '#007bff',
    tooltipTextSize: 14,
    currentCardIndex: 0,
  },
};

export const CustomSize: Story = {
  render: (args) => <HorizontalCtaTooltipWrapper {...args} />,
  args: {
    tooltipText: 'Large text tooltip',
    tooltipTextSize: 18,
    tooltipTextColor: '#333333',
    tooltipBackgroundColor: '#FFFFFF',
    currentCardIndex: 0,
  },
};

export const CustomBottomOffset: Story = {
  render: (args) => <HorizontalCtaTooltipWrapper {...args} />,
  args: {
    tooltipText: 'Tooltip with custom offset',
    tooltipBottomOffset: 50,
    tooltipTextColor: '#333333',
    tooltipTextSize: 14,
    tooltipBackgroundColor: '#FFFFFF',
    currentCardIndex: 0,
  },
};

export const TooltipKeep: Story = {
  render: (args) => <HorizontalCtaTooltipWrapper {...args} />,
  args: {
    tooltipText: 'This tooltip stays visible',
    tooltipKeep: true,
    tooltipTextColor: '#333333',
    tooltipTextSize: 14,
    tooltipBackgroundColor: '#FFFFFF',
    currentCardIndex: 1,
  },
};

export const WithAssetTooltips: Story = {
  render: (args) => <HorizontalCtaTooltipWrapper {...args} />,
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
    tooltipText: 'Swipe to explore',
    tooltipTextColor: '#333333',
    tooltipTextSize: 14,
    tooltipBackgroundColor: '#FFFFFF',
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
    tooltipText: '',
    tooltipTextColor: '#333333',
    tooltipTextSize: 14,
    tooltipBackgroundColor: '#FFFFFF',
    currentCardIndex: 0,
  },
};
