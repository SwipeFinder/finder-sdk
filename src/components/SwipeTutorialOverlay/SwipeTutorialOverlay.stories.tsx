import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { SwipeTutorialOverlay } from './SwipeTutorialOverlay';
import { motion } from 'motion/react';
import { defaultFeedUIConfig } from '../../../storybook/fixtures';

const meta: Meta<typeof SwipeTutorialOverlay> = {
  title: 'Components/SwipeTutorialOverlay',
  component: SwipeTutorialOverlay,
  parameters: {
    layout: 'padded',
  },
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof SwipeTutorialOverlay>;

const baseArgs = {
  swipeOptions: {
    right: { enabled: true, gesture: true, label: 'YES' },
    left: { enabled: true, gesture: true, label: 'NO' },
  },
  tutorialUiConfig: defaultFeedUIConfig.tutorial,
};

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
      <SwipeTutorialOverlay
        {...args}
      />
    </div>
  ),
  args: {
    ...baseArgs,
  },
};

export const WithCustomLabels: Story = {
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
      <SwipeTutorialOverlay
        {...args}
      />
    </div>
  ),
  args: {
    ...baseArgs,
    swipeOptions: {
      right: { enabled: true, gesture: true, label: 'LIKE' },
      left: { enabled: true, gesture: true, label: 'PASS' },
    },
  },
};

export const WithoutCardMovement: Story = {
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
      <SwipeTutorialOverlay
        {...args}
      />
    </div>
  ),
  args: {
    ...baseArgs,
  },
};

export const WithCustomHandStyle: Story = {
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
      <SwipeTutorialOverlay {...args} />
    </div>
  ),
  args: {
    ...baseArgs,
    tutorialUiConfig: {
      ...defaultFeedUIConfig.tutorial,
      size: 180,
      color: '#00E5FF',
      opacity: 100,
      verticalPosition: 60,
    },
  },
};

export const WithCycleCallback: Story = {
  render: (args) => {
    const [cycles, setCycles] = useState(0);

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

        <SwipeTutorialOverlay
          {...args}
          onAnimationCycleComplete={() => setCycles((prev) => prev + 1)}
        />
        <div
          style={{
            position: 'absolute',
            bottom: '20px',
            left: '50%',
            transform: 'translateX(-50%)',
            padding: '10px 14px',
            backgroundColor: 'rgba(0, 0, 0, 0.65)',
            color: 'white',
            borderRadius: '8px',
            fontSize: '14px',
            zIndex: 1000,
          }}
        >
          Completed cycles: {cycles}
        </div>
      </div>
    );
  },
  args: {
    ...baseArgs,
  },
};
