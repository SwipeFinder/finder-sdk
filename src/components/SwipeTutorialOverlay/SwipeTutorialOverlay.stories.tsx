import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { SwipeTutorialOverlay } from './SwipeTutorialOverlay';
import { motion } from 'motion/react';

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

export const Default: Story = {
  render: (args) => {
    const [cardX, setCardX] = useState(0);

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
        {/* Simulated card that moves with the hand */}
        <motion.div
          style={{
            position: 'absolute',
            width: '80%',
            height: '80%',
            left: '10%',
            top: '10%',
            backgroundColor: 'white',
            borderRadius: '12px',
            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '24px',
            color: '#333',
            x: cardX,
          }}
        >
          Card Content
        </motion.div>
        <SwipeTutorialOverlay
          {...args}
          onCardMove={(x) => setCardX(x)}
        />
      </div>
    );
  },
  args: {
    visible: true,
    animationDuration: 3000,
    startDelay: 500,
  },
};

export const WithCustomTiming: Story = {
  render: (args) => {
    const [cardX, setCardX] = useState(0);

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
        <motion.div
          style={{
            position: 'absolute',
            width: '80%',
            height: '80%',
            left: '10%',
            top: '10%',
            backgroundColor: 'white',
            borderRadius: '12px',
            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '24px',
            color: '#333',
            x: cardX,
          }}
        >
          Card Content
        </motion.div>
        <SwipeTutorialOverlay
          {...args}
          onCardMove={(x) => setCardX(x)}
        />
      </div>
    );
  },
  args: {
    visible: true,
    animationDuration: 2000,
    startDelay: 1000,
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
      <div
        style={{
          position: 'absolute',
          width: '80%',
          height: '80%',
          left: '10%',
          top: '10%',
          backgroundColor: 'white',
          borderRadius: '12px',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '24px',
          color: '#333',
        }}
      >
        Card Content (Static)
      </div>
      <SwipeTutorialOverlay 
        {...args} 
      />
    </div>
  ),
  args: {
    visible: true,
    animationDuration: 3000,
    startDelay: 500,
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
      <div
        style={{
          position: 'absolute',
          width: '80%',
          height: '80%',
          left: '10%',
          top: '10%',
          backgroundColor: 'white',
          borderRadius: '12px',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '24px',
          color: '#333',
        }}
      >
        Card Content (Overlay Hidden)
      </div>
      <SwipeTutorialOverlay {...args} />
    </div>
  ),
  args: {
    visible: false,
  },
};

export const ToggleVisibility: Story = {
  render: (args) => {
    const [visible, setVisible] = useState(true);
    const [cardX, setCardX] = useState(0);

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
        <motion.div
          style={{
            position: 'absolute',
            width: '80%',
            height: '80%',
            left: '10%',
            top: '10%',
            backgroundColor: 'white',
            borderRadius: '12px',
            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '24px',
            color: '#333',
            x: cardX,
          }}
        >
          Card Content
        </motion.div>
        <SwipeTutorialOverlay
          {...args}
          visible={visible}
          onCardMove={(x) => setCardX(x)}
        />
        <button
          onClick={() => setVisible(!visible)}
          style={{
            position: 'absolute',
            bottom: '20px',
            left: '50%',
            transform: 'translateX(-50%)',
            padding: '10px 20px',
            backgroundColor: visible ? '#ff4444' : '#44ff44',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '16px',
            fontWeight: 'bold',
            zIndex: 1000,
          }}
        >
          {visible ? 'Hide Overlay' : 'Show Overlay'}
        </button>
      </div>
    );
  },
  args: {
    animationDuration: 3000,
    startDelay: 500,
  },
};
