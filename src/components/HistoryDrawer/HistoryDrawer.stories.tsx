import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import React, { useState } from 'react';
import { HistoryDrawer } from './HistoryDrawer';
import { SwipeHistoryEntry, Card } from '../../lib/types';

const meta: Meta<typeof HistoryDrawer> = {
  title: 'Components/HistoryDrawer',
  component: HistoryDrawer,
  parameters: {
    layout: 'fullscreen',
  },
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof HistoryDrawer>;

// Sample cards
const sampleCards: Card[] = [
  {
    id: '1',
    type: 'image',
    title: 'Card 1 - Liked',
    image: 'https://picsum.photos/300/600?random=1',
    url: 'https://example.com/1',
    position: 1,
  },
  {
    id: '2',
    type: 'image',
    title: 'Card 2 - Disliked',
    image: 'https://picsum.photos/300/600?random=2',
    url: 'https://example.com/2',
    position: 2,
  },
  {
    id: '3',
    type: 'video',
    title: 'Card 3 - Maybe',
    video: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
    videoThumbnail: 'https://image.mux.com/x36xhzz/thumbnail.jpg',
    url: 'https://example.com/3',
    position: 3,
  },
  {
    id: '4',
    type: 'image',
    title: 'Card 4 - Seen',
    image: 'https://picsum.photos/300/600?random=4',
    url: 'https://example.com/4',
    position: 4,
  },
  {
    id: '5',
    type: 'image',
    title: 'Card 5 - Liked',
    image: 'https://picsum.photos/300/600?random=5',
    url: 'https://example.com/5',
    position: 5,
  },
];

// Sample swipe history
const sampleHistory: SwipeHistoryEntry[] = [
  {
    direction: 'right',
    card: sampleCards[0],
    timestamp: Date.now() - 5000,
  },
  {
    direction: 'left',
    card: sampleCards[1],
    timestamp: Date.now() - 4000,
  },
  {
    direction: 'up',
    card: sampleCards[2],
    timestamp: Date.now() - 3000,
  },
  {
    direction: 'down',
    card: sampleCards[3],
    timestamp: Date.now() - 2000,
  },
  {
    direction: 'right',
    card: sampleCards[4],
    timestamp: Date.now() - 1000,
  },
];

// Wrapper component to manage drawer state
const HistoryDrawerWrapper = (args: any) => {
  const [isOpen, setIsOpen] = useState(args.isOpen ?? false);

  return (
    <div style={{ position: 'relative', width: '100%', height: '100vh', backgroundColor: '#f5f5f5' }}>
      <button
        onClick={() => setIsOpen(true)}
        style={{
          position: 'absolute',
          top: '20px',
          left: '50%',
          transform: 'translateX(-50%)',
          padding: '12px 24px',
          backgroundColor: '#007bff',
          color: 'white',
          border: 'none',
          borderRadius: '8px',
          cursor: 'pointer',
          fontSize: '16px',
          zIndex: 1,
        }}
      >
        Open History Drawer
      </button>
      <HistoryDrawer
        {...args}
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
      />
    </div>
  );
};

export const Default: Story = {
  render: HistoryDrawerWrapper,
  args: {
    swipeHistory: sampleHistory,
    groupByDirection: false,
    height: '70%',
    maxHeight: '90%',
    closeButtonText: 'Close',
    onCardClick: fn(),
  },
};

export const GroupedByDirection: Story = {
  render: HistoryDrawerWrapper,
  args: {
    swipeHistory: sampleHistory,
    groupByDirection: true,
    height: '70%',
    maxHeight: '90%',
    closeButtonText: 'Close',
    onCardClick: fn(),
  },
};

export const Empty: Story = {
  render: HistoryDrawerWrapper,
  args: {
    swipeHistory: [],
    groupByDirection: false,
    height: '70%',
    maxHeight: '90%',
    closeButtonText: 'Close',
    onCardClick: fn(),
  },
};

export const WithCustomColors: Story = {
  render: HistoryDrawerWrapper,
  args: {
    swipeHistory: sampleHistory,
    groupByDirection: false,
    height: '70%',
    maxHeight: '90%',
    closeButtonText: 'Close',
    cardItemBackgroundColor: '#e3f2fd',
    cardItemTextColor: '#1976d2',
    onCardClick: fn(),
  },
};

export const LargeHistory: Story = {
  render: HistoryDrawerWrapper,
  args: {
    swipeHistory: [
      ...sampleHistory,
      {
        direction: 'right',
        card: {
          id: '6',
          type: 'image',
          title: 'Card 6',
          image: 'https://picsum.photos/300/600?random=6',
          url: 'https://example.com/6',
          position: 6,
        },
        timestamp: Date.now() - 900,
      },
      {
        direction: 'left',
        card: {
          id: '7',
          type: 'image',
          title: 'Card 7',
          image: 'https://picsum.photos/300/600?random=7',
          url: 'https://example.com/7',
          position: 7,
        },
        timestamp: Date.now() - 800,
      },
      {
        direction: 'up',
        card: {
          id: '8',
          type: 'video',
          title: 'Card 8 - Video',
          video: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
          videoThumbnail: 'https://image.mux.com/x36xhzz/thumbnail.jpg',
          url: 'https://example.com/8',
          position: 8,
        },
        timestamp: Date.now() - 700,
      },
    ],
    groupByDirection: true,
    height: '80%',
    maxHeight: '90%',
    closeButtonText: 'Close',
    onCardClick: fn(),
  },
};
