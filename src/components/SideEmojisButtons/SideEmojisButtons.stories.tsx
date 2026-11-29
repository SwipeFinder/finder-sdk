import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { SideEmojisButtons } from './SideEmojisButtons';

// Import emoji icons
import yesEmoji from '../../assets/emoji/regular/yes.svg';
import noEmoji from '../../assets/emoji/regular/no.svg';
import maybeEmoji from '../../assets/emoji/regular/maybe.svg';
import seenEmoji from '../../assets/emoji/regular/seen.svg';

const meta: Meta<typeof SideEmojisButtons> = {
  title: 'Components/SideEmojisButtons',
  component: SideEmojisButtons,
  parameters: {
    layout: 'padded',
  },
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof SideEmojisButtons>;

// Default buttons configuration (like and dislike only)
const defaultButtons = [
  {
    id: 'dislikeBtn',
    action: 'dislike' as const,
    label: 'NO',
    icon: noEmoji,
    altText: 'No',
  },
  {
    id: 'likeBtn',
    action: 'like' as const,
    label: 'YES',
    icon: yesEmoji,
    altText: 'Yes',
  },
];

// All four buttons configuration
const allButtons = [
  {
    id: 'dislikeBtn',
    action: 'dislike' as const,
    label: 'NO',
    icon: noEmoji,
    altText: 'No',
    enabled: true,
  },
  {
    id: 'likeBtn',
    action: 'like' as const,
    label: 'YES',
    icon: yesEmoji,
    altText: 'Yes',
    enabled: true,
  },
  {
    id: 'maybeBtn',
    action: 'maybe' as const,
    label: 'MAYBE',
    icon: maybeEmoji,
    altText: 'Maybe',
    enabled: true,
  },
  {
    id: 'seenBtn',
    action: 'seen' as const,
    label: 'SEEN',
    icon: seenEmoji,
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
      <SideEmojisButtons {...args} />
    </div>
  ),
  args: {
    buttons: defaultButtons,
  },
};

export const AllFourButtons: Story = {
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
      <SideEmojisButtons {...args} />
    </div>
  ),
  args: {
    buttons: allButtons,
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
      <SideEmojisButtons {...args} />
    </div>
  ),
  args: {
    buttons: [
      {
        id: 'dislikeBtn',
        action: 'dislike' as const,
        label: 'DISLIKE',
        icon: noEmoji,
        altText: 'Dislike',
      },
      {
        id: 'likeBtn',
        action: 'like' as const,
        label: 'LIKE',
        icon: yesEmoji,
        altText: 'Like',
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
        <SideEmojisButtons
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

export const OnlyLike: Story = {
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
      <SideEmojisButtons {...args} />
    </div>
  ),
  args: {
    buttons: [
      {
        id: 'likeBtn',
        action: 'like',
        label: 'YES',
        icon: yesEmoji,
        altText: 'Yes',
      },
    ],
  },
};

export const OnlyDislike: Story = {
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
      <SideEmojisButtons {...args} />
    </div>
  ),
  args: {
    buttons: [
      {
        id: 'dislikeBtn',
        action: 'dislike',
        label: 'NO',
        icon: noEmoji,
        altText: 'No',
      },
    ],
  },
};

export const WithCustomClasses: Story = {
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
      <SideEmojisButtons {...args} />
    </div>
  ),
  args: {
    buttons: defaultButtons,
    containerClass: 'custom-container',
    buttonClass: 'custom-button',
    labelClass: 'custom-label',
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
      <SideEmojisButtons {...args} />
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
      <SideEmojisButtons {...args} />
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

export const SmallButtons: Story = {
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
      <SideEmojisButtons {...args} />
    </div>
  ),
  args: {
    buttons: allButtons,
    buttonSize: 60,
  },
};

export const LargeButtons: Story = {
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
      <SideEmojisButtons {...args} />
    </div>
  ),
  args: {
    buttons: allButtons,
    buttonSize: 100,
  },
};
