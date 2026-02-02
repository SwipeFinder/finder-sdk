import type { Meta, StoryObj } from '@storybook/react';
import { useCallback, useState } from 'react';
import { ImageCard } from './ImageCard';
import { Card } from '../../lib/types';

const meta: Meta<typeof ImageCard> = {
  title: 'Components/ImageCard',
  component: ImageCard,
  parameters: {
    layout: 'padded',
  },
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof ImageCard>;

// Wrapper component to handle image loading
const ImageCardWrapper = (args: any) => {
  const [ready, setReady] = useState(args.ready ?? true);

  const handleImageReady = useCallback((imageElement: HTMLImageElement | null) => {
    if (imageElement) {
      // Image is ready, can perform any actions needed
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
      <ImageCard
        card={args.card}
        onImageReady={handleImageReady}
        ready={ready}
        lazyLoad={args.lazyLoad ?? false}
        innerGradient={innerGradient}
        cardTitleSize={cardTitleSize}
        cardTitlePosition={cardTitlePosition}
        directionLabels={directionLabels}
        className={args.className}
      />
    </div>
  );
};

// Sample card
const sampleCard: Card = {
  id: '1',
  title: 'Sample Card Title',
  image: 'https://picsum.photos/300/600?random=1',
  type: 'image',
};

export const Default: Story = {
  render: ImageCardWrapper,
  args: {
    card: sampleCard,
  },
};

export const WithLongTitle: Story = {
  render: ImageCardWrapper,
  args: {
    card: {
      ...sampleCard,
      title: 'This is a very long card title that might wrap to multiple lines',
    },
  },
};

export const NoTitle: Story = {
  render: ImageCardWrapper,
  args: {
    card: {
      ...sampleCard,
      title: '',
    },
  },
};

export const CustomTitleSize: Story = {
  render: ImageCardWrapper,
  args: {
    card: sampleCard,
    cardTitleSize: 32,
  },
};

export const CustomTitlePosition: Story = {
  render: ImageCardWrapper,
  args: {
    card: sampleCard,
    cardTitlePosition: 40,
  },
};

export const GradientBottom: Story = {
  render: ImageCardWrapper,
  args: {
    card: sampleCard,
    innerGradient: 'bottom',
  },
};

export const GradientTop: Story = {
  render: ImageCardWrapper,
  args: {
    card: sampleCard,
    innerGradient: 'top',
  },
};

export const GradientTopAndBottom: Story = {
  render: ImageCardWrapper,
  args: {
    card: sampleCard,
    innerGradient: 'top-and-bottom',
  },
};

export const NoGradient: Story = {
  render: ImageCardWrapper,
  args: {
    card: sampleCard,
    innerGradient: 'none',
  },
};

export const CustomDirectionLabels: Story = {
  render: ImageCardWrapper,
  args: {
    card: sampleCard,
    directionLabels: {
      right: 'LIKE',
      left: 'DISLIKE',
      up: 'MAYBE',
      down: 'SEEN',
    },
  },
};

export const DifferentImage: Story = {
  render: ImageCardWrapper,
  args: {
    card: {
      ...sampleCard,
      image: 'https://picsum.photos/300/600?random=2',
      title: 'Different Image',
    },
  },
};

export const LazyLoad: Story = {
  render: ImageCardWrapper,
  args: {
    card: sampleCard,
    lazyLoad: true,
  },
};

export const ReadyState: Story = {
  render: (args) => {
    const [ready, setReady] = useState(false);

    const handleImageReady = useCallback((imageElement: HTMLImageElement | null) => {
      if (imageElement) {
        // Image is ready, can perform any actions needed
      }
    }, []);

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
          <ImageCard
            card={args.card}
            onImageReady={handleImageReady}
            ready={ready}
            lazyLoad={args.lazyLoad ?? false}
            innerGradient={args.innerGradient}
            cardTitleSize={args.cardTitleSize}
            cardTitlePosition={args.cardTitlePosition}
            directionLabels={args.directionLabels}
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
            {ready ? 'Image will load when ready is true' : 'Image will not load until ready is set to true'}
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
  },
};
