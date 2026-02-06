import type { Meta, StoryObj } from '@storybook/react';
import { useCallback, useState } from 'react';
import { ImageCard } from './ImageCard';
import { ImageCard as ImageCardType } from '../../types/card';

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
        className={args.className}
      />
    </div>
  );
};

// Sample card
const sampleCard: ImageCardType = {
  id: '1',
  title: 'Sample Card Title',
  imageUrl: 'https://picsum.photos/300/600?random=1',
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

export const LazyLoad: Story = {
  render: ImageCardWrapper,
  args: {
    card: sampleCard,
    lazyLoad: true,
  },
};
