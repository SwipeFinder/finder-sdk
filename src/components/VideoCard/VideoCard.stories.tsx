import type { Meta, StoryObj } from '@storybook/react';
import { useState, useCallback } from 'react';
import { VideoCard } from './VideoCard';
import { Card } from '../../lib/types';

const meta: Meta<typeof VideoCard> = {
  title: 'Components/VideoCard',
  component: VideoCard,
  parameters: {
    layout: 'padded',
  },
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof VideoCard>;

// Helper function to setup video playback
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

// Sample video card
// Note: Using HLS format (.m3u8) as the component only supports HLS
const sampleCard: Card = {
  id: '1',
  title: 'Sample Video Card',
  video: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
  videoThumbnail: 'https://image.mux.com/x36xhzz/thumbnail.jpg',
  type: 'video',
};


// Wrapper component to handle video playback and convert creation props
const VideoCardWrapper = (args: any) => {
  const [ready, setReady] = useState(args.ready ?? true);

  const handleVideoReady = useCallback((videoElement: HTMLVideoElement | null) => {
    if (videoElement) {
      // Video is ready, can perform any actions needed
    }
  }, []);

  const handlePlayRequested = useCallback((videoElement: HTMLVideoElement | null) => {
    if (videoElement) {
      setupVideoPlayback(videoElement);
    }
  }, []);

  // Extract props from creation object if provided, otherwise use direct props
  const innerGradient = args.innerGradient || (args.creation?.innerGradient === 'linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.8) 100%)' ? 'bottom' : args.creation?.innerGradient || 'bottom');
  const cardTitleSize = args.cardTitleSize ?? args.creation?.cardTitleSize ?? 24;
  const cardTitlePosition = args.cardTitlePosition ?? args.creation?.cardTitlePosition ?? 20;
  const directionLabels = args.directionLabels || {
    right: args.creation?.swipeOptions?.right?.label || 'Like',
    left: args.creation?.swipeOptions?.left?.label || 'Dislike',
    up: args.creation?.swipeOptions?.up?.label || 'Maybe',
    down: args.creation?.swipeOptions?.down?.label || 'Seen',
  };

  return (
    <div
      style={{
        position: 'relative',
        width: '300px',
        height: '600px',
        margin: '0 auto',
        border: '1px solid #ccc',
        borderRadius: '8px',
        overflow: 'hidden',
      }}
    >
      <VideoCard
        card={args.card}
        cardIndex={args.cardIndex ?? 0}
        isActive={args.isActive ?? true}
        isMuted={args.isMuted ?? true}
        volume={args.volume ?? 0.5}
        onVideoReady={handleVideoReady}
        onPlayRequested={handlePlayRequested}
        ready={ready}
        innerGradient={innerGradient}
        cardTitleSize={cardTitleSize}
        cardTitlePosition={cardTitlePosition}
        directionLabels={directionLabels}
        className={args.className}
      />
    </div>
  );
};

export const Default: Story = {
  render: VideoCardWrapper,
  args: {
    card: sampleCard,
    cardIndex: 0,
    isActive: true,
    isMuted: true,
  },
};

export const WithLongTitle: Story = {
  render: VideoCardWrapper,
  args: {
    card: {
      ...sampleCard,
      title: 'This is a very long card title that might wrap to multiple lines',
    },
    cardIndex: 0,
    isActive: true,
    isMuted: true,
  },
};

export const NoTitle: Story = {
  render: VideoCardWrapper,
  args: {
    card: {
      ...sampleCard,
      title: '',
    },
    cardIndex: 0,
    isActive: true,
    isMuted: true,
  },
};

export const CustomTitleSize: Story = {
  render: VideoCardWrapper,
  args: {
    card: sampleCard,
    cardIndex: 0,
    cardTitleSize: 32,
    isActive: true,
    isMuted: true,
  },
};

export const CustomTitlePosition: Story = {
  render: VideoCardWrapper,
  args: {
    card: sampleCard,
    cardIndex: 0,
    cardTitlePosition: 40,
    isActive: true,
    isMuted: true,
  },
};

export const GradientBottom: Story = {
  render: VideoCardWrapper,
  args: {
    card: sampleCard,
    cardIndex: 0,
    innerGradient: 'bottom',
    isActive: true,
    isMuted: true,
  },
};

export const GradientTop: Story = {
  render: VideoCardWrapper,
  args: {
    card: sampleCard,
    cardIndex: 0,
    innerGradient: 'top',
    isActive: true,
    isMuted: true,
  },
};

export const GradientTopAndBottom: Story = {
  render: VideoCardWrapper,
  args: {
    card: sampleCard,
    cardIndex: 0,
    innerGradient: 'top-and-bottom',
    isActive: true,
    isMuted: true,
  },
};

export const NoGradient: Story = {
  render: VideoCardWrapper,
  args: {
    card: sampleCard,
    cardIndex: 0,
    innerGradient: 'none',
    isActive: true,
    isMuted: true,
  },
};

export const CustomDirectionLabels: Story = {
  render: VideoCardWrapper,
  args: {
    card: sampleCard,
    cardIndex: 0,
    isMuted: true,
    directionLabels: {
      right: 'LIKE',
      left: 'DISLIKE',
      up: 'MAYBE',
      down: 'SEEN',
    },
    isActive: true,
  },
};

export const WithThumbnail: Story = {
  render: VideoCardWrapper,
  args: {
    card: {
      ...sampleCard,
      videoThumbnail: 'https://image.mux.com/x36xhzz/thumbnail.jpg',
    },
    cardIndex: 0,
    isMuted: true,
    isActive: true,
  },
};

export const Unmuted: Story = {
  render: VideoCardWrapper,
  args: {
    card: sampleCard,
    cardIndex: 0,
    isMuted: false,
    isActive: true,
  },
};


export const InactiveCard: Story = {
  render: VideoCardWrapper,
  args: {
    card: sampleCard,
    cardIndex: 1,
    isMuted: true,
    isActive: false,
  },
};

export const ReadyState: Story = {
  render: (args) => {
    const [ready, setReady] = useState(false);

    const handleVideoReady = useCallback((videoElement: HTMLVideoElement | null) => {
      if (videoElement) {
        // Video is ready, can perform any actions needed
      }
    }, []);

    const handlePlayRequested = useCallback((videoElement: HTMLVideoElement | null) => {
      if (videoElement) {
        setupVideoPlayback(videoElement);
      }
    }, []);

    // Extract props from creation object if provided, otherwise use direct props
    const innerGradient = args.innerGradient || (args.creation?.innerGradient === 'linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.8) 100%)' ? 'bottom' : args.creation?.innerGradient || 'bottom');
    const cardTitleSize = args.cardTitleSize ?? args.creation?.cardTitleSize ?? 24;
    const cardTitlePosition = args.cardTitlePosition ?? args.creation?.cardTitlePosition ?? 20;
    const directionLabels = args.directionLabels || {
      right: args.creation?.swipeOptions?.right?.label || 'Like',
      left: args.creation?.swipeOptions?.left?.label || 'Dislike',
      up: args.creation?.swipeOptions?.up?.label || 'Maybe',
      down: args.creation?.swipeOptions?.down?.label || 'Seen',
    };

    return (
      <div>
        <div
          style={{
            position: 'relative',
            width: '300px',
            height: '600px',
            margin: '0 auto',
            border: '1px solid #ccc',
            borderRadius: '8px',
            overflow: 'hidden',
          }}
        >
          <VideoCard
            card={args.card}
            cardIndex={args.cardIndex ?? 0}
            isActive={args.isActive ?? true}
            isMuted={args.isMuted ?? true}
            volume={args.volume ?? 0.5}
            onVideoReady={handleVideoReady}
            onPlayRequested={handlePlayRequested}
            ready={ready}
            innerGradient={innerGradient}
            cardTitleSize={cardTitleSize}
            cardTitlePosition={cardTitlePosition}
            directionLabels={directionLabels}
            className={args.className}
          />
        </div>
        <div
          style={{
            marginTop: '20px',
            textAlign: 'center',
            padding: '16px',
            backgroundColor: 'rgba(255, 255, 255, 0.9)',
            borderRadius: '8px',
          }}
        >
          <p style={{ margin: '0 0 8px 0', color: '#666', fontSize: '14px' }}>
            Ready state: <strong>{ready ? 'Ready' : 'Not Ready'}</strong>
          </p>
          <p style={{ margin: '0 0 12px 0', color: '#666', fontSize: '12px' }}>
            {ready ? 'Video will load when ready is true' : 'Video will not load until ready is set to true'}
          </p>
          <button
            onClick={() => setReady(!ready)}
            style={{
              padding: '8px 16px',
              backgroundColor: ready ? '#28a745' : '#dc3545',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontWeight: '600',
            }}
          >
            {ready ? 'Set Not Ready' : 'Set Ready'}
          </button>
        </div>
      </div>
    );
  },
  args: {
    card: sampleCard,
    isActive: true,
    isMuted: true,
  },
};
