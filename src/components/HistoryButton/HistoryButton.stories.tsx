import type { Meta, StoryObj } from '@storybook/react';
import React, { useEffect, useState } from 'react';
import { HistoryButton } from './HistoryButton';
import { Positioned } from '../Positioned/Positioned';
import { HistoryUIConfig } from '../../types/FeedUIConfig';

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

type StoryArgs = {
  historyUIConfig: HistoryUIConfig;
  show?: boolean;
};

// Wrapper component for interactive stories
const HistoryButtonWrapper = (args: StoryArgs) => {
  const [show, setShow] = useState(args.show ?? false);
  const { historyUIConfig } = args;
  const buttonBottomPosition = historyUIConfig.buttonBottomPosition;
  const buttonLeftPosition = historyUIConfig.buttonLeftPosition;

  // Sync show state with args when Storybook controls change
  useEffect(() => {
    setShow(args.show ?? false);
  }, [args.show]);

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
      {historyUIConfig.enabled && show && (
        <Positioned
          x={`${buttonLeftPosition}%`}
          y={`${100 - buttonBottomPosition}%`}
          centered
          zIndex={1000}
        >
          <HistoryButton
            historyUIConfig={historyUIConfig}
            show={show}
            onOpenHistory={() => {}}
          />
        </Positioned>
      )}
    </div>
  );
};

const baseHistoryUIConfig: HistoryUIConfig = {
  enabled: true,
  buttonSize: 40,
  buttonColor: '#415c77',
  tooltipText: 'View your swipe history',
  tooltipTextSize: 12,
  tooltipTextColor: '#000000',
  tooltipBackgroundColor: '#FFFFFF',
  tooltipTimeout: 3000,
  buttonBottomPosition: 20,
  buttonLeftPosition: 50,
  drawerHeight: 70,
  drawerMaxHeight: 90,
  drawerCloseButtonText: 'Close',
  drawerItemBackgroundColor: '#F2F2F2',
  drawerItemTextColor: '#181818',
  drawerContentBackgroundColor: '#FFFFFF',
  drawerTabsBackgroundColor: '#f5f5f5',
  drawerTabsBorderColor: '#e0e0e0',
  drawerEndCardType: 'list',
};

export const Default: Story = {
  render: (args) => <HistoryButtonWrapper {...args} />,
  args: {
    show: true,
    historyUIConfig: baseHistoryUIConfig,
  },
};

export const WithTooltip: Story = {
  render: (args) => <HistoryButtonWrapper {...args} />,
  args: {
    show: true,
    historyUIConfig: {
      ...baseHistoryUIConfig,
      tooltipTimeout: 5000,
    },
  },
};

export const CustomTooltipText: Story = {
  render: (args) => <HistoryButtonWrapper {...args} />,
  args: {
    show: true,
    historyUIConfig: {
      ...baseHistoryUIConfig,
      tooltipText: 'Tap to see<br>your history',
      tooltipTimeout: 4000,
    },
  },
};

export const CustomSize: Story = {
  render: (args) => <HistoryButtonWrapper {...args} />,
  args: {
    show: true,
    historyUIConfig: {
      ...baseHistoryUIConfig,
      buttonSize: 60,
      tooltipText: 'Large button',
    },
  },
};

export const CustomColor: Story = {
  render: (args) => <HistoryButtonWrapper {...args} />,
  args: {
    show: true,
    historyUIConfig: {
      ...baseHistoryUIConfig,
      buttonColor: '#ff6b6b',
      tooltipText: 'Red button',
    },
  },
};

export const CustomPosition: Story = {
  render: (args) => <HistoryButtonWrapper {...args} />,
  args: {
    show: true,
    historyUIConfig: {
      ...baseHistoryUIConfig,
      buttonBottomPosition: 50,
      tooltipText: 'Higher position',
    },
  },
};

export const CustomTooltipStyle: Story = {
  render: (args) => <HistoryButtonWrapper {...args} />,
  args: {
    show: true,
    historyUIConfig: {
      ...baseHistoryUIConfig,
      tooltipText: 'Custom styled tooltip',
      tooltipTextSize: 14,
      tooltipTextColor: '#ffffff',
      tooltipBackgroundColor: '#333333',
    },
  },
};

export const LongTooltipText: Story = {
  render: (args) => <HistoryButtonWrapper {...args} />,
  args: {
    show: true,
    historyUIConfig: {
      ...baseHistoryUIConfig,
      tooltipText: 'This is a longer tooltip text that demonstrates how the component handles multiple lines of text',
      tooltipTimeout: 5000,
    },
  },
};

export const Hidden: Story = {
  render: (args) => {
    const buttonBottomPosition = args.historyUIConfig.buttonBottomPosition;
    const buttonLeftPosition = args.historyUIConfig.buttonLeftPosition;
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
        {args.historyUIConfig.enabled && args.show && (
          <Positioned
            x={`${buttonLeftPosition}%`}
            y={`${100 - buttonBottomPosition}%`}
            centered
            zIndex={1000}
          >
            <HistoryButton historyUIConfig={args.historyUIConfig} show={args.show} />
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
          <p>Button is hidden (show: false)</p>
        </div>
      </div>
    );
  },
  args: {
    show: false,
    historyUIConfig: baseHistoryUIConfig,
  },
};

export const Disabled: Story = {
  render: (args) => {
    const buttonBottomPosition = args.historyUIConfig.buttonBottomPosition;
    const buttonLeftPosition = args.historyUIConfig.buttonLeftPosition;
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
        {args.historyUIConfig.enabled && args.show && (
          <Positioned
            x={`${buttonLeftPosition}%`}
            y={`${100 - buttonBottomPosition}%`}
            centered
            zIndex={1000}
          >
            <HistoryButton historyUIConfig={args.historyUIConfig} show={args.show} />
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
          <p>History button is disabled (enabled: false)</p>
        </div>
      </div>
    );
  },
  args: {
    show: true,
    historyUIConfig: {
      ...baseHistoryUIConfig,
      enabled: false,
    },
  },
};
