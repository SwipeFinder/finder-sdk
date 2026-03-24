import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import React, { useEffect, useState } from 'react';
import { VolumeControl } from './VolumeControl';
import { VolumeControlUIConfig } from '../../types/FeedUIConfig';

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
    visible: {
      control: 'boolean',
      description: 'Whether the control is visible',
    },
    volume: {
      control: { type: 'range', min: 0, max: 1, step: 0.01 },
      defaultValue: 0.5,
      description: 'Volume level (0-1)',
    },
    visible: {
      control: 'boolean',
      description: 'Whether the control is visible',
    },
    className: {
      control: 'text',
      description: 'Additional CSS class name',
    },
    onToggleMute: {
      action: 'toggleMute',
      description: 'Callback when mute should be toggled',
    },
    onVolumeChange: {
      action: 'volumeChange',
      description: 'Callback when volume should be changed',
    },
    'volumeControlUIConfig.size': {
      control: { type: 'range', min: 0, max: 100, step: 1 },
      defaultValue: 30,
      description: 'Size of the volume control in pixels',
    },
    'volumeControlUIConfig.volumeControl': {
      control: 'boolean',
      description: 'Whether the volume control is enabled',
    },
    'volumeControlUIConfig.position': {
      control: 'select',
      options: ['top-left', 'top-right', 'bottom-left', 'bottom-right'],
      description: 'Position of the volume control button',
    },
  },
};

export default meta;
type Story = StoryObj<typeof VolumeControl>;

// Wrapper component for stories
const VolumeControlWrapper = (args: any) => {
  const [isMuted, setIsMuted] = useState(args.isMuted ?? true);
  const [volume, setVolume] = useState(args.volume ?? 0.5);

  useEffect(() => {
    setIsMuted(args.isMuted ?? true);
    setVolume(args.volume ?? 0.5);
  }, [args.isMuted, args.volume]);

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

const defaultVolumeControlUIConfig: VolumeControlUIConfig = {
  enabled: true,
  size: 30,
  position: 'top-right',
  volumeControl: true,
};

export const Default: Story = {
  render: VolumeControlWrapper,
  args: {
    volumeControlUIConfig: defaultVolumeControlUIConfig,
    isMuted: true,
    volume: 0.5,
    visible: true,
    onToggleMute: fn(),
    onVolumeChange: fn(),
  },
};


