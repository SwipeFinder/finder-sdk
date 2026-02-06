import type { Meta, StoryObj } from '@storybook/react';
import { useState, useCallback } from 'react';
import { fn } from '@storybook/test';
import { SwipeableCard } from './SwipeableCard';
import { Card } from '../../types/card';

const meta: Meta<typeof SwipeableCard> = {
  title: 'Components/SwipeableCard',
  component: SwipeableCard,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    card: {
      control: 'object',
      description: 'Card data to render',
    },
    cardIndex: {
      control: 'number',
      description: 'Card index in the stack',
    },
    isActive: {
      control: 'boolean',
      description: 'Whether the card is currently active/visible',
    },
    isAnimating: {
      control: 'boolean',
      description: 'Whether swipe animation is currently in progress',
    },
    isMuted: {
      control: 'boolean',
      description: 'Whether video is muted (for video cards)',
    },
    volume: {
      control: { type: 'range', min: 0, max: 1, step: 0.1 },
      description: 'Video volume (0-1, for video cards)',
    },
    ready: {
      control: 'boolean',
      description: 'Whether the card should start loading',
    },
    zIndex: {
      control: 'number',
      description: 'Z-index for the card',
    },
  },
};

export default meta;
type Story = StoryObj<typeof SwipeableCard>;

// Sample image card
const sampleImageCard: Card = {
  id: '1',
  type: 'image',
  title: 'Sample Image Card',
  imageUrl: 'https://picsum.photos/300/600?random=1',
  url: 'https://example.com',
  position: 1,
};

// Sample video card
const sampleVideoCard: Card = {
  id: '2',
  type: 'video',
  title: 'Sample Video Card',
  videoUrl: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
  videoThumbnail: 'https://picsum.photos/300/600?random=3',
  summaryImage: 'https://picsum.photos/300/600?random=4',
  url: 'https://example.com',
  position: 2,
};

// Sample creation with all swipe options enabled
const defaultCreation: any = {
  _id: '1',
  name: 'Test Creation',
  type: 'swipe',
  tooltipTextColor: '#000000',
  defaultMode: 'active' as any,
  swipeOptions: {
    right: { enabled: true, label: 'Like', gesture: true },
    left: { enabled: true, label: 'Dislike', gesture: true },
    up: { enabled: true, label: 'Maybe', gesture: true },
    down: { enabled: true, label: 'Seen', gesture: true },
  },
  enableFilters: false,
  enableLocalHistory: false,
  enableSmallEmoji: false,
  size: 'medium',
  localHistoryButtonColor: '#415c77',
  localHistoryButtonSize: 40,
  localHistoryButtonPosition: 20,
  enableSwiping: true,
  swipedTooltipText: 'Swiped',
  activeModeStyle: 'default',
  innerGradient: 'bottom',
  innerGradientColor: '#000000',
  cardButtonPosition: 20,
  cardButtonBackgroundColor: '#007bff',
  cardButtonBackgroundColorTransition: '#0056b3',
  cardButtonTextColor: '#ffffff',
  summaryTabsBackgroundColor: '#ffffff',
  summaryTabsBorderColor: '#e0e0e0',
  summaryCardItemBackgroundColor: '#f5f5f5',
  summaryCardItemTextColor: '#000000',
  summaryContentBackgroundColor: '#ffffff',
  cardButtonFontSize: 16,
  enableCardsCounter: false,
  cardsCounterPosition: 20,
  cardsCounterText: 'Cards',
  endCardTitle: 'No more cards',
  endCardType: 'list',
  cardTitleSize: 24,
  cardTitlePosition: 20,
  emojiButtonSize: 50,
  emojiButtonsVerticalPosition: 50,
  emojiButtonsHorizontalPosition: 20,
  filtersPosition: 100,
  texts: { _id: '1' },
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  __v: 0,
};

// Helper function to setup video playback (for video cards)
const setupVideoPlayback = async (videoElement: any): Promise<void> => {
  if (!videoElement) return;

  try {
    if (videoElement.readyState === undefined || videoElement.readyState < 2) {
      await new Promise<void>((resolve) => {
        const onLoadedData = () => {
          videoElement.removeEventListener('loadeddata', onLoadedData);
          resolve();
        };
        videoElement.addEventListener('loadeddata', onLoadedData);
        setTimeout(() => {
          videoElement.removeEventListener('loadeddata', onLoadedData);
          resolve();
        }, 3000);
      });
    }

    if (videoElement.currentTime !== undefined) {
      videoElement.currentTime = 0;
    }

    let retryCount = 0;
    const maxRetries = 5;

    const attemptPlay = async () => {
      try {
        if (videoElement.play) {
          await videoElement.play();
        }
      } catch (error) {
        if (retryCount < maxRetries) {
          retryCount++;
          if (videoElement.load) {
            videoElement.load();
          }
          setTimeout(attemptPlay, 500 * retryCount);
        }
      }
    };

    setTimeout(() => {
      attemptPlay();
    }, 200);
  } catch (error) {
    console.warn('Video playback setup error:', error);
  }
};

// Wrapper component to handle swipe callbacks and state
const SwipeableCardWrapper = (args: any) => {
  const [isAnimating, setIsAnimating] = useState(false);
  const [swipeLog, setSwipeLog] = useState<string[]>([]);

  const handleSwipe = useCallback((direction: string, callback: () => void) => {
    setIsAnimating(true);
    setSwipeLog(prev => [...prev, `Swiped ${direction} at ${new Date().toLocaleTimeString()}`]);
    callback();
    
    // Simulate animation
    setTimeout(() => {
      setIsAnimating(false);
    }, 2000);
  }, []);

  const handleVideoReady = useCallback((element: HTMLVideoElement | null) => {
    // Video is ready, but don't play yet - just preload
  }, []);

  const handlePlayRequested = useCallback((element: HTMLVideoElement | null) => {
    if (element && (element.tagName === 'HLS-VIDEO' || element.tagName === 'VIDEO')) {
      setupVideoPlayback(element);
    }
  }, []);

  const handleImageReady = useCallback((element: HTMLImageElement | null) => {
    // Images don't need special handling
  }, []);

  return (
    <div style={{ position: 'relative', width: '300px', height: '600px' }}>
      <SwipeableCard
        {...args}
        isAnimating={isAnimating}
        onVideoReady={handleVideoReady}
        onPlayRequested={handlePlayRequested}
        onImageReady={handleImageReady}
        onSwipeLeft={args.onSwipeLeft ? () => handleSwipe('left', args.onSwipeLeft) : undefined}
        onSwipeRight={args.onSwipeRight ? () => handleSwipe('right', args.onSwipeRight) : undefined}
        onSwipeUp={args.onSwipeUp ? () => handleSwipe('up', args.onSwipeUp) : undefined}
        onSwipeDown={args.onSwipeDown ? () => handleSwipe('down', args.onSwipeDown) : undefined}
      />
      {swipeLog.length > 0 && (
        <div
          style={{
            position: 'absolute',
            bottom: '-100px',
            left: 0,
            right: 0,
            padding: '10px',
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            color: 'white',
            borderRadius: '4px',
            fontSize: '12px',
            maxHeight: '80px',
            overflowY: 'auto',
          }}
        >
          <div style={{ fontWeight: 'bold', marginBottom: '5px' }}>Swipe Log:</div>
          {swipeLog.slice(-5).map((log, idx) => (
            <div key={idx}>{log}</div>
          ))}
        </div>
      )}
    </div>
  );
};

export const ImageCard: Story = {
  render: SwipeableCardWrapper,
  args: {
    card: sampleImageCard,
    cardIndex: 0,
    isActive: true,
    creation: defaultCreation,
    isMuted: true,
    volume: 0.5,
    ready: true,
    zIndex: 999,
    onSwipeLeft: fn(),
    onSwipeRight: fn(),
    onSwipeUp: fn(),
    onSwipeDown: fn(),
    onVideoReady: fn(),
    onPlayRequested: fn(),
    onImageReady: fn(),
  },
};

export const VideoCard: Story = {
  render: SwipeableCardWrapper,
  args: {
    card: sampleVideoCard,
    cardIndex: 0,
    isActive: true,
    creation: defaultCreation,
    isMuted: true,
    volume: 0.5,
    ready: true,
    zIndex: 999,
    onSwipeLeft: fn(),
    onSwipeRight: fn(),
    onSwipeUp: fn(),
    onSwipeDown: fn(),
    onVideoReady: fn(),
    onPlayRequested: fn(),
    onImageReady: fn(),
  },
};

export const HorizontalSwipeOnly: Story = {
  render: SwipeableCardWrapper,
  args: {
    card: sampleImageCard,
    cardIndex: 0,
    isActive: true,
    creation: {
      ...defaultCreation,
      swipeOptions: {
        right: { enabled: true, label: 'Like', gesture: true },
        left: { enabled: true, label: 'Dislike', gesture: true },
        up: { enabled: false, label: 'Maybe', gesture: false },
        down: { enabled: false, label: 'Seen', gesture: false },
      },
    },
    isMuted: true,
    volume: 0.5,
    ready: true,
    zIndex: 999,
    onSwipeLeft: fn(),
    onSwipeRight: fn(),
    onSwipeUp: fn(),
    onSwipeDown: fn(),
    onVideoReady: fn(),
    onPlayRequested: fn(),
    onImageReady: fn(),
  },
};

export const VerticalSwipeOnly: Story = {
  render: SwipeableCardWrapper,
  args: {
    card: sampleImageCard,
    cardIndex: 0,
    isActive: true,
    creation: {
      ...defaultCreation,
      swipeOptions: {
        right: { enabled: false, label: 'Like', gesture: false },
        left: { enabled: false, label: 'Dislike', gesture: false },
        up: { enabled: true, label: 'Maybe', gesture: true },
        down: { enabled: true, label: 'Seen', gesture: true },
      },
    },
    isMuted: true,
    volume: 0.5,
    ready: true,
    zIndex: 999,
    onSwipeLeft: fn(),
    onSwipeRight: fn(),
    onSwipeUp: fn(),
    onSwipeDown: fn(),
    onVideoReady: fn(),
    onPlayRequested: fn(),
    onImageReady: fn(),
  },
};

export const CustomDirectionLabels: Story = {
  render: SwipeableCardWrapper,
  args: {
    card: sampleImageCard,
    cardIndex: 0,
    isActive: true,
    creation: {
      ...defaultCreation,
      swipeOptions: {
        right: { enabled: true, label: 'LOVE IT', gesture: true },
        left: { enabled: true, label: 'PASS', gesture: true },
        up: { enabled: true, label: 'SAVE', gesture: true },
        down: { enabled: true, label: 'VIEWED', gesture: true },
      },
    },
    isMuted: true,
    volume: 0.5,
    ready: true,
    zIndex: 999,
    onSwipeLeft: fn(),
    onSwipeRight: fn(),
    onSwipeUp: fn(),
    onSwipeDown: fn(),
    onVideoReady: fn(),
    onPlayRequested: fn(),
    onImageReady: fn(),
  },
};

export const InactiveCard: Story = {
  render: SwipeableCardWrapper,
  args: {
    card: sampleImageCard,
    cardIndex: 1,
    isActive: false,
    creation: defaultCreation,
    isMuted: true,
    volume: 0.5,
    ready: true,
    zIndex: 998,
    onSwipeLeft: fn(),
    onSwipeRight: fn(),
    onSwipeUp: fn(),
    onSwipeDown: fn(),
    onVideoReady: fn(),
    onPlayRequested: fn(),
    onImageReady: fn(),
  },
};

export const NotReady: Story = {
  render: SwipeableCardWrapper,
  args: {
    card: sampleImageCard,
    cardIndex: 0,
    isActive: true,
    creation: defaultCreation,
    isMuted: true,
    volume: 0.5,
    ready: false,
    zIndex: 999,
    onSwipeLeft: fn(),
    onSwipeRight: fn(),
    onSwipeUp: fn(),
    onSwipeDown: fn(),
    onVideoReady: fn(),
    onPlayRequested: fn(),
    onImageReady: fn(),
  },
};

export const DuringAnimation: Story = {
  render: (args) => {
    const [swipeLog, setSwipeLog] = useState<string[]>([]);

    const handleSwipe = useCallback((direction: string, callback?: () => void) => {
      setSwipeLog(prev => [...prev, `Swiped ${direction} at ${new Date().toLocaleTimeString()}`]);
      if (callback) {
        callback();
      }
    }, []);

    return (
      <div style={{ position: 'relative', width: '300px', height: '600px' }}>
        <SwipeableCard
          {...args}
          isAnimating={true}
          onSwipeLeft={args.onSwipeLeft ? () => handleSwipe('left', args.onSwipeLeft) : undefined}
          onSwipeRight={args.onSwipeRight ? () => handleSwipe('right', args.onSwipeRight) : undefined}
          onSwipeUp={args.onSwipeUp ? () => handleSwipe('up', args.onSwipeUp) : undefined}
          onSwipeDown={args.onSwipeDown ? () => handleSwipe('down', args.onSwipeDown) : undefined}
        />
        <div
          style={{
            position: 'absolute',
            bottom: '-50px',
            left: 0,
            right: 0,
            padding: '10px',
            backgroundColor: 'rgba(255, 193, 7, 0.9)',
            color: 'black',
            borderRadius: '4px',
            fontSize: '12px',
            textAlign: 'center',
            fontWeight: 'bold',
          }}
        >
          Animation in progress - swipes disabled
        </div>
      </div>
    );
  },
  args: {
    card: sampleImageCard,
    cardIndex: 0,
    isActive: true,
    creation: defaultCreation,
    isMuted: true,
    volume: 0.5,
    ready: true,
    zIndex: 999,
    onSwipeLeft: fn(),
    onSwipeRight: fn(),
    onSwipeUp: fn(),
    onSwipeDown: fn(),
    onVideoReady: fn(),
    onPlayRequested: fn(),
    onImageReady: fn(),
  },
};

export const UnmutedVideo: Story = {
  render: SwipeableCardWrapper,
  args: {
    card: sampleVideoCard,
    cardIndex: 0,
    isActive: true,
    creation: defaultCreation,
    isMuted: false,
    volume: 0.7,
    ready: true,
    zIndex: 999,
    onSwipeLeft: fn(),
    onSwipeRight: fn(),
    onSwipeUp: fn(),
    onSwipeDown: fn(),
    onVideoReady: fn(),
    onPlayRequested: fn(),
    onImageReady: fn(),
  },
};

export const CustomGradient: Story = {
  render: SwipeableCardWrapper,
  args: {
    card: sampleImageCard,
    cardIndex: 0,
    isActive: true,
    creation: {
      ...defaultCreation,
      innerGradient: 'top-and-bottom',
    },
    isMuted: true,
    volume: 0.5,
    ready: true,
    zIndex: 999,
    onSwipeLeft: fn(),
    onSwipeRight: fn(),
    onSwipeUp: fn(),
    onSwipeDown: fn(),
    onVideoReady: fn(),
    onPlayRequested: fn(),
    onImageReady: fn(),
  },
};

export const NoGradient: Story = {
  render: SwipeableCardWrapper,
  args: {
    card: sampleImageCard,
    cardIndex: 0,
    isActive: true,
    creation: {
      ...defaultCreation,
      innerGradient: 'none',
    },
    isMuted: true,
    volume: 0.5,
    ready: true,
    zIndex: 999,
    onSwipeLeft: fn(),
    onSwipeRight: fn(),
    onSwipeUp: fn(),
    onSwipeDown: fn(),
    onVideoReady: fn(),
    onPlayRequested: fn(),
    onImageReady: fn(),
  },
};

export const CustomTitleSize: Story = {
  render: SwipeableCardWrapper,
  args: {
    card: {
      ...sampleImageCard,
      title: 'Card with Custom Title Size',
    },
    cardIndex: 0,
    isActive: true,
    creation: {
      ...defaultCreation,
      cardTitleSize: 32,
      cardTitlePosition: 40,
    },
    isMuted: true,
    volume: 0.5,
    ready: true,
    zIndex: 999,
    onSwipeLeft: fn(),
    onSwipeRight: fn(),
    onSwipeUp: fn(),
    onSwipeDown: fn(),
    onVideoReady: fn(),
    onPlayRequested: fn(),
    onImageReady: fn(),
  },
};

export const StackedCards: Story = {
  render: () => {
    const [isAnimating, setIsAnimating] = useState(false);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [swipeLog, setSwipeLog] = useState<string[]>([]);

    const cards = [sampleImageCard, sampleVideoCard, { ...sampleImageCard, id: '3', image: 'https://picsum.photos/300/600?random=3' }];

    const handleSwipe = useCallback((direction: string) => {
      setIsAnimating(true);
      setSwipeLog(prev => [...prev, `Swiped ${direction} on card ${currentIndex + 1}`]);
      
      setTimeout(() => {
        setCurrentIndex(prev => Math.min(prev + 1, cards.length - 1));
        setIsAnimating(false);
      }, 2000);
    }, [currentIndex, cards.length]);

    return (
      <div style={{ position: 'relative', width: '300px', height: '600px' }}>
        {cards.map((card, idx) => {
          const zIndex = 999 - idx;
          const isActive = idx === currentIndex;
          const isVisible = idx <= currentIndex + 1;

          if (!isVisible) return null;

          const onSwipeLeft = fn(() => isActive && handleSwipe('left'));
          const onSwipeRight = fn(() => isActive && handleSwipe('right'));
          const onSwipeUp = fn(() => isActive && handleSwipe('up'));
          const onSwipeDown = fn(() => isActive && handleSwipe('down'));
          const onVideoReady = fn();
          const onPlayRequested = fn();
          const onImageReady = fn();

          return (
            <div
              key={card.id}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                opacity: isActive ? 1 : 0.7,
                transform: isActive ? 'scale(1)' : `scale(${1 - (currentIndex - idx) * 0.05})`,
                transition: 'opacity 0.3s, transform 0.3s',
              }}
            >
              <SwipeableCard
                card={card}
                cardIndex={idx}
                isActive={isActive}
                creation={defaultCreation}
                isAnimating={isAnimating && isActive}
                onSwipeLeft={onSwipeLeft}
                onSwipeRight={onSwipeRight}
                onSwipeUp={onSwipeUp}
                onSwipeDown={onSwipeDown}
                onVideoReady={onVideoReady}
                onPlayRequested={onPlayRequested}
                onImageReady={onImageReady}
                isMuted={true}
                volume={0.5}
                ready={true}
                zIndex={zIndex}
              />
            </div>
          );
        })}
        {swipeLog.length > 0 && (
          <div
            style={{
              position: 'absolute',
              bottom: '-100px',
              left: 0,
              right: 0,
              padding: '10px',
              backgroundColor: 'rgba(0, 0, 0, 0.8)',
              color: 'white',
              borderRadius: '4px',
              fontSize: '12px',
              maxHeight: '80px',
              overflowY: 'auto',
            }}
          >
            <div style={{ fontWeight: 'bold', marginBottom: '5px' }}>Swipe Log:</div>
            {swipeLog.slice(-5).map((log, idx) => (
              <div key={idx}>{log}</div>
            ))}
          </div>
        )}
      </div>
    );
  },
};
