import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import React, { useState, useMemo } from 'react';
import { HistoryDrawer, HistoryDrawerProps } from './HistoryDrawer';
import { SwipeHistoryEntry, SwipeDirection } from '../../types/swipe';
import { Card } from '../../types/card';
import {
  defaultHistoryUIConfig,
  defaultNavigationUIConfig,
  defaultSummaryUIConfig,
  sampleCards,
  sampleSwipeHistory,
} from '../../../storybook/fixtures';
import { createGetCardsByDirection } from '../../../storybook/story-helpers';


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

const sampleHistory: SwipeHistoryEntry[] = sampleSwipeHistory;

type StoryArgs = Omit<HistoryDrawerProps, 'isOpen' | 'onClose' | 'getCardsByDirection'>;

// Wrapper component to manage drawer open state
const HistoryDrawerWrapper = (args: StoryArgs) => {
  const [isOpen, setIsOpen] = useState(false);
  
  // Create getCardsByDirection function from swipe history
  const getCardsByDirection = useMemo(() => {
    return (direction: SwipeDirection): Card[] => createGetCardsByDirection(args.swipeHistory || [])(direction);
  }, [args.swipeHistory]);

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
        getCardsByDirection={getCardsByDirection}
      />
    </div>
  );
};

export const Default: Story = {
  render: HistoryDrawerWrapper,
  args: {
    swipeHistory: sampleHistory,
    historyUIConfig: defaultHistoryUIConfig,
    navigationUIConfig: defaultNavigationUIConfig,
    summaryUIConfig: defaultSummaryUIConfig,
    onCardClick: fn(),
  },
};

export const GridLayout: Story = {
  render: HistoryDrawerWrapper,
  args: {
    swipeHistory: sampleHistory,
    historyUIConfig: defaultHistoryUIConfig,
    navigationUIConfig: defaultNavigationUIConfig,
    summaryUIConfig: {
      ...defaultSummaryUIConfig,
      endCardType: 'grid',
    },
    onCardClick: fn(),
  },
};

export const Empty: Story = {
  render: HistoryDrawerWrapper,
  args: {
    swipeHistory: [],
    historyUIConfig: defaultHistoryUIConfig,
    navigationUIConfig: defaultNavigationUIConfig,
    summaryUIConfig: defaultSummaryUIConfig,
    onCardClick: fn(),
  },
};

export const WithCustomColors: Story = {
  render: HistoryDrawerWrapper,
  args: {
    swipeHistory: sampleHistory,
    historyUIConfig: defaultHistoryUIConfig,
    navigationUIConfig: defaultNavigationUIConfig,
    summaryUIConfig: {
      ...defaultSummaryUIConfig,
      cardItemBackgroundColor: '#e3f2fd',
      cardItemTextColor: '#1976d2',
      tabsBackgroundColor: '#f0f0f0',
      tabsBorderColor: '#ccc',
      contentBackgroundColor: '#ffffff',
    },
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
          imageUrl: 'https://picsum.photos/300/600?random=6',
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
          imageUrl: 'https://picsum.photos/300/600?random=7',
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
          videoUrl: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
          videoThumbnail: 'https://image.mux.com/x36xhzz/thumbnail.jpg',
          url: 'https://example.com/8',
          position: 8,
        },
        timestamp: Date.now() - 700,
      },
    ],
    historyUIConfig: {
      ...defaultHistoryUIConfig,
      drawerHeight: 80,
    },
    navigationUIConfig: defaultNavigationUIConfig,
    summaryUIConfig: defaultSummaryUIConfig,
    onCardClick: fn(),
  },
};
