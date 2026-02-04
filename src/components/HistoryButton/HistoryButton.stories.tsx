import type { Meta, StoryObj } from '@storybook/react';
import { useState, useEffect } from 'react';
import { HistoryButton } from './HistoryButton';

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

// Wrapper component for interactive stories
const HistoryButtonWrapper = (args: any) => {
  const [show, setShow] = useState(args.show ?? false);

  // Sync show state with args when Storybook controls change
  useEffect(() => {
    setShow(args.show ?? false);
  }, [args.show]);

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
        show={show}
        onOpenHistory={handleOpenHistory}
      />
    </div>
  );
};

export const Default: Story = {
  render: (args) => <HistoryButtonWrapper {...args} />,
  args: {
    enabled: true,
    show: true,
    buttonSize: 40,
    buttonColor: '#415c77',
    buttonBottomPosition: 20,
    buttonLeftPosition: 50,
    tooltipText: 'View your swipe history',
    tooltipTextSize: 12,
    tooltipTextColor: '#000000',
    tooltipBackgroundColor: '#FFFFFF',
    tooltipTimeout: 3000,
  },
};

export const WithTooltip: Story = {
  render: (args) => <HistoryButtonWrapper {...args} />,
  args: {
    enabled: true,
    show: true,
    buttonSize: 40,
    buttonColor: '#415c77',
    buttonBottomPosition: 20,
    buttonLeftPosition: 50,
    tooltipText: 'View your swipe history',
    tooltipTextSize: 12,
    tooltipTextColor: '#000000',
    tooltipBackgroundColor: '#FFFFFF',
    tooltipTimeout: 5000,
  },
};

export const CustomTooltipText: Story = {
  render: (args) => <HistoryButtonWrapper {...args} />,
  args: {
    enabled: true,
    show: true,
    buttonSize: 40,
    buttonColor: '#415c77',
    buttonBottomPosition: 20,
    buttonLeftPosition: 50,
    tooltipText: 'Tap to see<br>your history',
    tooltipTextSize: 12,
    tooltipTextColor: '#000000',
    tooltipBackgroundColor: '#FFFFFF',
    tooltipTimeout: 4000,
  },
};

export const CustomSize: Story = {
  render: (args) => <HistoryButtonWrapper {...args} />,
  args: {
    enabled: true,
    show: true,
    buttonSize: 60,
    buttonColor: '#415c77',
    buttonBottomPosition: 20,
    buttonLeftPosition: 50,
    tooltipText: 'Large button',
    tooltipTextSize: 12,
    tooltipTextColor: '#000000',
    tooltipBackgroundColor: '#FFFFFF',
    tooltipTimeout: 3000,
  },
};

export const CustomColor: Story = {
  render: (args) => <HistoryButtonWrapper {...args} />,
  args: {
    enabled: true,
    show: true,
    buttonSize: 40,
    buttonColor: '#ff6b6b',
    buttonBottomPosition: 20,
    buttonLeftPosition: 50,
    tooltipText: 'Red button',
    tooltipTextSize: 12,
    tooltipTextColor: '#000000',
    tooltipBackgroundColor: '#FFFFFF',
    tooltipTimeout: 3000,
  },
};

export const CustomPosition: Story = {
  render: (args) => <HistoryButtonWrapper {...args} />,
  args: {
    enabled: true,
    show: true,
    buttonSize: 40,
    buttonColor: '#415c77',
    buttonBottomPosition: 50,
    buttonLeftPosition: 50,
    tooltipText: 'Higher position',
    tooltipTextSize: 12,
    tooltipTextColor: '#000000',
    tooltipBackgroundColor: '#FFFFFF',
    tooltipTimeout: 3000,
  },
};

export const CustomTooltipStyle: Story = {
  render: (args) => <HistoryButtonWrapper {...args} />,
  args: {
    enabled: true,
    show: true,
    buttonSize: 40,
    buttonColor: '#415c77',
    buttonBottomPosition: 20,
    buttonLeftPosition: 50,
    tooltipText: 'Custom styled tooltip',
    tooltipTextSize: 14,
    tooltipTextColor: '#ffffff',
    tooltipBackgroundColor: '#333333',
    tooltipTimeout: 3000,
  },
};

export const LongTooltipText: Story = {
  render: (args) => <HistoryButtonWrapper {...args} />,
  args: {
    enabled: true,
    show: true,
    buttonSize: 40,
    buttonColor: '#415c77',
    buttonBottomPosition: 20,
    buttonLeftPosition: 50,
    tooltipText: 'This is a longer tooltip text that demonstrates how the component handles multiple lines of text',
    tooltipTextSize: 12,
    tooltipTextColor: '#000000',
    tooltipBackgroundColor: '#FFFFFF',
    tooltipTimeout: 5000,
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
        <p>Button is hidden (show: false)</p>
      </div>
    </div>
  ),
  args: {
    enabled: true,
    show: false,
    buttonSize: 40,
    buttonColor: '#415c77',
    buttonBottomPosition: 20,
    buttonLeftPosition: 50,
    tooltipText: 'View your swipe history',
    tooltipTextSize: 12,
    tooltipTextColor: '#000000',
    tooltipBackgroundColor: '#FFFFFF',
    tooltipTimeout: 3000,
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
        <p>History button is disabled (enabled: false)</p>
      </div>
    </div>
  ),
  args: {
    enabled: false,
    show: true,
    buttonSize: 40,
    buttonColor: '#415c77',
    buttonBottomPosition: 20,
    buttonLeftPosition: 50,
    tooltipText: 'View your swipe history',
    tooltipTextSize: 12,
    tooltipTextColor: '#000000',
    tooltipBackgroundColor: '#FFFFFF',
    tooltipTimeout: 3000,
  },
};
