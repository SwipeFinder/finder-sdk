import type { Meta, StoryObj } from '@storybook/react';
import { CardList } from './CardList';
import { Card } from '../../lib/types';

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
    image: 'https://via.placeholder.com/300x300?text=Product+1',
    price: 99.99,
    currency: 'USD',
    position: 1,
  },
  {
    id: '2',
    type: 'image',
    title: 'Sample Product 2',
    url: 'https://example.com/product/2',
    image: 'https://via.placeholder.com/300x300?text=Product+2',
    price: 149.99,
    currency: 'USD',
    position: 2,
  },
  {
    id: '3',
    type: 'image',
    title: 'Product Without Image',
    url: 'https://example.com/product/3',
    price: 79.99,
    currency: 'EUR',
    position: 3,
  },
  {
    id: '4',
    type: 'video',
    title: 'Video Product',
    url: 'https://example.com/product/4',
    videoThumbnail: 'https://via.placeholder.com/300x300?text=Video+Thumbnail',
    summaryImage: 'https://via.placeholder.com/300x300?text=Summary+Image',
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
    cardStyle: 'summary',
  },
};

export const Clickable: Story = {
  args: {
    cards: sampleCards,
    clickable: true,
    padding: '20px',
    cardStyle: 'summary',
  },
};

export const DrawerStyle: Story = {
  args: {
    cards: sampleCards,
    clickable: true,
    padding: '20px',
    cardStyle: 'drawer',
  },
};

export const NoPadding: Story = {
  args: {
    cards: sampleCards,
    clickable: false,
    padding: '0',
    cardStyle: 'summary',
  },
};

export const CustomPadding: Story = {
  args: {
    cards: sampleCards,
    clickable: false,
    padding: '40px',
    cardStyle: 'summary',
  },
};

export const SingleCard: Story = {
  args: {
    cards: [sampleCards[0]],
    clickable: true,
    padding: '20px',
    cardStyle: 'summary',
  },
};

export const Empty: Story = {
  args: {
    cards: [],
    clickable: false,
    padding: '20px',
    cardStyle: 'summary',
  },
};
