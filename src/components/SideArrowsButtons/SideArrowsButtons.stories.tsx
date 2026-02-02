import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { SideArrowsButtons } from './SideArrowsButtons';

const meta: Meta<typeof SideArrowsButtons> = {
  title: 'Components/SideArrowsButtons',
  component: SideArrowsButtons,
  parameters: {
    layout: 'padded',
  },
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof SideArrowsButtons>;

// Default buttons configuration
const defaultButtons = [
  {
    id: 'maybeBtn',
    action: 'maybe' as const,
    label: 'MAYBE',
    icon: '',
    altText: 'Maybe',
    enabled: true,
  },
  {
    id: 'dislikeBtn',
    action: 'dislike' as const,
    label: 'NO',
    icon: '',
    altText: 'No',
    enabled: true,
  },
  {
    id: 'likeBtn',
    action: 'like' as const,
    label: 'YES',
    icon: '',
    altText: 'Yes',
    enabled: true,
  },
  {
    id: 'seenBtn',
    action: 'seen' as const,
    label: 'SEEN',
    icon: '',
    altText: 'Seen',
    enabled: true,
  },
];

export const Default: Story = {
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
      <SideArrowsButtons {...args} />
    </div>
  ),
  args: {
    buttons: defaultButtons,
  },
};

export const CustomLabels: Story = {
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
      <SideArrowsButtons {...args} />
    </div>
  ),
  args: {
    buttons: [
      {
        id: 'maybeBtn',
        action: 'maybe',
        label: 'MAYBE',
        icon: '',
        altText: 'Maybe',
        enabled: true,
      },
      {
        id: 'dislikeBtn',
        action: 'dislike',
        label: 'DISLIKE',
        icon: '',
        altText: 'Dislike',
        enabled: true,
      },
      {
        id: 'likeBtn',
        action: 'like',
        label: 'LIKE',
        icon: '',
        altText: 'Like',
        enabled: true,
      },
      {
        id: 'seenBtn',
        action: 'seen',
        label: 'SEEN',
        icon: '',
        altText: 'Seen',
        enabled: true,
      },
    ],
  },
};

export const WithClickHandler: Story = {
  render: (args) => {
    const [lastAction, setLastAction] = useState<string | null>(null);
    const [clickCount, setClickCount] = useState(0);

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
        <SideArrowsButtons
          {...args}
          onButtonClick={(action, buttonId) => {
            setLastAction(`${action} (${buttonId})`);
            setClickCount((prev) => prev + 1);
          }}
        />
        <div
          style={{
            position: 'absolute',
            top: '20px',
            left: '50%',
            transform: 'translateX(-50%)',
            padding: '16px',
            backgroundColor: 'rgba(255, 255, 255, 0.9)',
            borderRadius: '8px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
            zIndex: 200,
          }}
        >
          <h4 style={{ margin: '0 0 8px 0', textAlign: 'center' }}>Button Click Handler</h4>
          <p style={{ margin: '0 0 4px 0', color: '#666', fontSize: '14px', textAlign: 'center' }}>
            Last action: {lastAction || 'None'}
          </p>
          <p style={{ margin: '0', color: '#666', fontSize: '14px', textAlign: 'center' }}>
            Total clicks: {clickCount}
          </p>
        </div>
      </div>
    );
  },
  args: {
    buttons: defaultButtons,
  },
};

export const WithDemoMode: Story = {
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
      <SideArrowsButtons {...args} />
    </div>
  ),
  args: {
    buttons: defaultButtons,
    ctaText: 'Swipe to explore',
    isDemoMode: true,
    tooltipTextColor: '#333333',
    tooltipTextSize: 14,
    tooltipBackgroundColor: '#FFFFFF',
  },
};

export const PartialButtons: Story = {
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
      <SideArrowsButtons {...args} />
    </div>
  ),
  args: {
    buttons: [
      {
        id: 'dislikeBtn',
        action: 'dislike',
        label: 'NO',
        icon: '',
        altText: 'No',
        enabled: true,
      },
      {
        id: 'likeBtn',
        action: 'like',
        label: 'YES',
        icon: '',
        altText: 'Yes',
        enabled: true,
      },
    ],
  },
};

export const WithDisabledButtons: Story = {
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
      <SideArrowsButtons {...args} />
    </div>
  ),
  args: {
    buttons: [
      {
        id: 'maybeBtn',
        action: 'maybe',
        label: 'MAYBE',
        icon: '',
        altText: 'Maybe',
        enabled: false,
      },
      {
        id: 'dislikeBtn',
        action: 'dislike',
        label: 'NO',
        icon: '',
        altText: 'No',
        enabled: true,
      },
      {
        id: 'likeBtn',
        action: 'like',
        label: 'YES',
        icon: '',
        altText: 'Yes',
        enabled: true,
      },
      {
        id: 'seenBtn',
        action: 'seen',
        label: 'SEEN',
        icon: '',
        altText: 'Seen',
        enabled: false,
      },
    ],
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
      <SideArrowsButtons {...args} />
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
        <p>Buttons are hidden (visible prop is false)</p>
      </div>
    </div>
  ),
  args: {
    buttons: defaultButtons,
    visible: false,
  },
};

export const AnimatingDisabled: Story = {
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
      <SideArrowsButtons {...args} />
      <div
        style={{
          position: 'absolute',
          top: '20px',
          left: '50%',
          transform: 'translateX(-50%)',
          padding: '16px',
          backgroundColor: 'rgba(255, 255, 255, 0.9)',
          borderRadius: '8px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          zIndex: 200,
        }}
      >
        <p style={{ margin: '0', color: '#666', fontSize: '14px', textAlign: 'center' }}>
          Buttons are disabled (isAnimating is true)
        </p>
      </div>
    </div>
  ),
  args: {
    buttons: defaultButtons,
    isAnimating: true,
  },
};
