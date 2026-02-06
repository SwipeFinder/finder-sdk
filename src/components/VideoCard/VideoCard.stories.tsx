import type { Meta, StoryObj } from '@storybook/react';
import { useState, useCallback } from 'react';
import { VideoCard } from './VideoCard';
import { VideoCard as VideoCardType } from '../../types/card';

const meta: Meta<typeof VideoCard> = {
  title: 'Components/VideoCard',
  component: VideoCard,
  parameters: {
    layout: 'padded',
  },
  tags: ['autodocs'],
  argTypes: {
    volume: {
      control: { type: 'range', min: 0, max: 1, step: 0.01 },
      defaultValue: 0.5,
      description: 'Volume level (0-1)',
    },
    cardTitlePosition: {
      control: { type: 'range', min: 0, max: 100, step: 1 },
      defaultValue: 20,
      description: 'Card title position from bottom in percentage',
    },
    cardTitleSize: {
      control: { type: 'range', min: 0, max: 100, step: 1 },
      defaultValue: 20,
      description: 'Card title size in pixels',
    },
  },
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
const sampleCard: VideoCardType = {
  id: '1',
  title: 'Sample Video Card',
  videoUrl: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
  videoThumbnail: 'https://picsum.photos/300/600?random=1',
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

export const WithThumbnail: Story = {
  render: VideoCardWrapper,
  args: {
    card: {
      ...sampleCard,
      videoThumbnail: 'https://picsum.photos/300/600?random=1',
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