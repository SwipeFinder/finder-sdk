import type { Meta, StoryObj } from '@storybook/react-vite';
import { CardList } from './CardList';
import { Card } from '../../types/card';

const meta: Meta<typeof CardList> = {
  title: 'Components/CardList',
  component: CardList,
  parameters: {
    layout: 'padded',
  },
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof CardList>;

// Sample card data
const sampleCards: Card[] = [
  {
    id: '1',
    type: 'image',
    title: 'Sample Product 1',
    url: 'https://example.com/product/1',
    imageUrl: 'https://picsum.photos/300/300?random=1',
    price: 99.99,
    currency: 'USD',
    position: 1,
  },
  {
    id: '2',
    type: 'image',
    title: 'Sample Product 2',
    url: 'https://example.com/product/2',
    imageUrl: 'https://picsum.photos/300/300?random=2',
    price: 149.99,
    currency: 'USD',
    position: 2,
  },
  {
    id: '3',
    type: 'image',
    title: 'Product Without Image',
    url: 'https://example.com/product/3',
    imageUrl: '',
    price: 79.99,
    currency: 'EUR',
    position: 3,
  },
  {
    id: '4',
    type: 'video',
    title: 'Video Product',
    url: 'https://example.com/product/4',
    videoThumbnail: 'https://picsum.photos/300/300?random=4',
    summaryImage: 'https://picsum.photos/300/300?random=5',
    videoUrl: 'https://example.com/product/4',
    price: 199.99,
    currency: 'USD',
    position: 4,
  },
];

export const Default: Story = {
  args: {
    cards: sampleCards,
    clickable: false,
    padding: '20px',
  },
};

export const Clickable: Story = {
  args: {
    cards: sampleCards,
    clickable: true,
    padding: '20px',
    onCardClick: (cardId, cardUrl, cardPosition) => {
      console.log('Card clicked:', { cardId, cardUrl, cardPosition });
      // In real usage, this would handle the click (e.g., open URL, send analytics)
    },
  },
};

export const NoPadding: Story = {
  args: {
    cards: sampleCards,
    clickable: false,
    padding: '0',
  },
};

export const CustomPadding: Story = {
  args: {
    cards: sampleCards,
    clickable: false,
    padding: '40px',
  },
};

export const SingleCard: Story = {
  args: {
    cards: [sampleCards[0]],
    clickable: true,
    padding: '20px',
    onCardClick: (cardId, cardUrl, cardPosition) => {
      console.log('Card clicked:', { cardId, cardUrl, cardPosition });
    },
  },
};

export const Empty: Story = {
  args: {
    cards: [],
    clickable: false,
    padding: '20px',
  },
};

export const GridLayout: Story = {
  args: {
    cards: sampleCards,
    clickable: true,
    layout: 'grid',
    onCardClick: (cardId, cardUrl, cardPosition) => {
      console.log('Card clicked:', { cardId, cardUrl, cardPosition });
    },
  },
};

export const GridLayoutNonClickable: Story = {
  args: {
    cards: sampleCards,
    clickable: false,
    layout: 'grid',
  },
};
