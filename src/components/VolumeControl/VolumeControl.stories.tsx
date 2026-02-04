import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import React, { useState } from 'react';
import { VolumeControl } from './VolumeControl';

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

// Wrapper component for stories
const VolumeControlWrapper = (args: any) => {
  const [isMuted, setIsMuted] = useState(args.isMuted ?? true);
  const [volume, setVolume] = useState(args.volume ?? 0.5);

  const handleToggleMute = () => {
    setIsMuted(!isMuted);
    if (args.onToggleMute) {
      args.onToggleMute();
    }
  };

  const handleVolumeChange = (newVolume: number) => {
    setVolume(newVolume);
    if (args.onVolumeChange) {
      args.onVolumeChange(newVolume);
    }
  };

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
        volume={volume}
        onToggleMute={handleToggleMute}
        onVolumeChange={handleVolumeChange}
      />
    </div>
  );
};

export const Default: Story = {
  render: VolumeControlWrapper,
  args: {
    isMuted: true,
    volume: 0.5,
    visible: true,
    position: 'top-right',
    volumeControl: false,
    onToggleMute: fn(),
    onVolumeChange: fn(),
  },
};


