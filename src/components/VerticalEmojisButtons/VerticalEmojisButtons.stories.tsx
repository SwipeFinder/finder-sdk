import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { VerticalEmojisButtons } from './VerticalEmojisButtons';

// Import emoji icons
import yesEmoji from '../../assets/emoji/regular/yes.svg';
import noEmoji from '../../assets/emoji/regular/no.svg';
import maybeEmoji from '../../assets/emoji/regular/maybe.svg';
import seenEmoji from '../../assets/emoji/regular/seen.svg';

const meta: Meta<typeof VerticalEmojisButtons> = {
  title: 'Components/VerticalEmojisButtons',
  component: VerticalEmojisButtons,
  parameters: {
    layout: 'padded',
  },
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof VerticalEmojisButtons>;

// Default buttons configuration
const defaultButtons = [
  {
    id: 'likeBtn',
    action: 'like' as const,
    label: 'YES',
    icon: yesEmoji,
    altText: 'Yes',
  },
  {
    id: 'dislikeBtn',
    action: 'dislike' as const,
    label: 'NO',
    icon: noEmoji,
    altText: 'No',
  },
  {
    id: 'maybeBtn',
    action: 'maybe' as const,
    label: 'MAYBE',
    icon: maybeEmoji,
    altText: 'Maybe',
  },
  {
    id: 'seenBtn',
    action: 'seen' as const,
    label: 'SEEN',
    icon: seenEmoji,
    altText: 'Seen',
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
      <VerticalEmojisButtons {...args} />
    </div>
  ),
  args: {
    buttons: defaultButtons,
    verticalPosition: 50,
    horizontalPosition: 20,
  },
};

export const WithTooltip: Story = {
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
      <VerticalEmojisButtons {...args} />
    </div>
  ),
  args: {
    buttons: defaultButtons,
    tooltipText: 'Swipe to explore',
    verticalPosition: 50,
    horizontalPosition: 20,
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
      <VerticalEmojisButtons {...args} />
    </div>
  ),
  args: {
    buttons: [
      {
        id: 'likeBtn',
        action: 'like',
        label: 'LIKE',
        icon: yesEmoji,
        altText: 'Like',
      },
      {
        id: 'dislikeBtn',
        action: 'dislike',
        label: 'DISLIKE',
        icon: noEmoji,
        altText: 'Dislike',
      },
      {
        id: 'maybeBtn',
        action: 'maybe',
        label: 'MAYBE',
        icon: maybeEmoji,
        altText: 'Maybe',
      },
      {
        id: 'seenBtn',
        action: 'seen',
        label: 'SEEN',
        icon: seenEmoji,
        altText: 'Seen',
      },
    ],
    verticalPosition: 50,
    horizontalPosition: 20,
  },
};

export const CustomPosition: Story = {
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
      <VerticalEmojisButtons {...args} />
    </div>
  ),
  args: {
    buttons: defaultButtons,
    verticalPosition: 100,
    horizontalPosition: 50,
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
        <VerticalEmojisButtons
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
            left: '20px',
            right: '20px',
            padding: '16px',
            backgroundColor: 'rgba(255, 255, 255, 0.9)',
            borderRadius: '8px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          }}
        >
          <h4 style={{ margin: '0 0 8px 0' }}>Button Click Handler</h4>
          <p style={{ margin: '0 0 4px 0', color: '#666', fontSize: '14px' }}>
            Last action: {lastAction || 'None'}
          </p>
          <p style={{ margin: '0', color: '#666', fontSize: '14px' }}>
            Total clicks: {clickCount}
          </p>
        </div>
      </div>
    );
  },
  args: {
    buttons: defaultButtons,
    verticalPosition: 50,
    horizontalPosition: 20,
  },
};

export const TooltipKeep: Story = {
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
      <VerticalEmojisButtons {...args} />
    </div>
  ),
  args: {
    buttons: defaultButtons,
    tooltipText: 'This tooltip stays visible',
    tooltipKeep: true,
    verticalPosition: 50,
    horizontalPosition: 20,
  },
};

export const CustomTooltipColors: Story = {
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
      <VerticalEmojisButtons {...args} />
    </div>
  ),
  args: {
    buttons: defaultButtons,
    tooltipText: 'Custom colored tooltip',
    tooltipTextColor: '#FFFFFF',
    tooltipBackgroundColor: '#007bff',
    verticalPosition: 50,
    horizontalPosition: 20,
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
      <VerticalEmojisButtons {...args} />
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
    verticalPosition: 50,
    horizontalPosition: 20,
    visible: false,
  },
};

export const TwoButtons: Story = {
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
      <VerticalEmojisButtons {...args} />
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
      {
        id: 'dislikeBtn',
        action: 'dislike',
        label: 'NO',
        icon: noEmoji,
        altText: 'No',
      },
    ],
    verticalPosition: 50,
    horizontalPosition: 20,
  },
};

