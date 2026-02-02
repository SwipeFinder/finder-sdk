import type { Meta, StoryObj } from '@storybook/react';
import { VolumeControl } from './VolumeControl';
import { useVolumeControl, useVideoCardsVisibility } from './useVolumeControl';

const meta: Meta<typeof VolumeControl> = {
  title: 'Components/VolumeControl',
  component: VolumeControl,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    isMuted: {
      control: 'boolean',
      description: 'Current mute state',
    },
    onToggleMute: {
      action: 'toggleMute',
      description: 'Callback when mute should be toggled',
    },
    visible: {
      control: 'boolean',
      description: 'Whether the control is visible',
    },
    position: {
      control: 'select',
      options: ['top-left', 'top-right', 'bottom-left', 'bottom-right'],
      description: 'Position of the volume control button',
    },
    className: {
      control: 'text',
      description: 'Additional CSS class name',
    },
  },
};

export default meta;
type Story = StoryObj<typeof VolumeControl>;

// Wrapper component to use hooks in stories
const VolumeControlWrapper = (args: any) => {
  const { isMuted, toggleMute } = useVolumeControl(args.isMuted ?? true);
  const visible = useVideoCardsVisibility(args.visible);

  return (
    <div
      style={{
        position: 'relative',
        width: '400px',
        height: '400px',
        margin: '0 auto',
        backgroundColor: '#e0e0e0',
        borderRadius: '8px',
      }}
    >
      <VolumeControl
        {...args}
        isMuted={isMuted}
        onToggleMute={toggleMute}
        visible={visible}
      />
    </div>
  );
};

export const Default: Story = {
  render: VolumeControlWrapper,
  args: {
    isMuted: true,
    visible: true,
    position: 'top-right',
  },
};


