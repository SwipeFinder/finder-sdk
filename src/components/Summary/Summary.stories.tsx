import type { Meta, StoryObj } from '@storybook/react';
import { Summary, SummaryProps } from './Summary';
import { Card } from '../../types/card';

const meta: Meta<typeof Summary> = {
  title: 'Components/Summary',
  component: Summary,
  parameters: {
    layout: 'padded',
  },
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof Summary>;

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
    imageUrl: 'https://picsum.photos/300/300?random=3',
    price: 79.99,
    currency: 'EUR',
    position: 3,
  },
  {
    id: '4',
    type: 'video',
    title: 'Video Product',
    url: 'https://example.com/product/4',
    videoUrl: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
    videoThumbnail: 'https://picsum.photos/300/300?random=4',
    summaryImage: 'https://picsum.photos/300/300?random=5',
    price: 199.99,
    currency: 'USD',
    position: 4,
  },
  {
    id: '5',
    type: 'image',
    title: 'Another Product',
    url: 'https://example.com/product/5',
    imageUrl: 'https://picsum.photos/300/300?random=6',
    price: 249.99,
    currency: 'USD',
    position: 5,
  },
];

const defaultSwipeOptions = {
  right: { enabled: true, label: 'Like', gesture: true },
  left: { enabled: true, label: 'Dislike', gesture: true },
  up: { enabled: true, label: 'Maybe', gesture: true },
  down: { enabled: true, label: 'Seen', gesture: true },
};

const renderContainer = (args: SummaryProps) => (
  <div style={{ width: '100%', height: '600px' }}>
    <Summary {...args} />
  </div>
);

export const Default: Story = {
  args: {
    cardsByDirection: {
      right: [sampleCards[0], sampleCards[1]],
      left: [sampleCards[2]],
      up: [sampleCards[3]],
      down: [sampleCards[4]],
    },
    swipeOptions: defaultSwipeOptions,
    endCardType: 'list',
    explanationVisible: false,
    visible: true,
    onCardClick: (cardId, cardUrl, cardPosition) => {
      console.log('Card clicked:', { cardId, cardUrl, cardPosition });
    },
    onShareClick: (rightCardIds, upCardIds) => {
      console.log('Share clicked:', { rightCardIds, upCardIds });
    },
  },
  render: renderContainer,
};

export const GridLayout: Story = {
  args: {
    cardsByDirection: {
      right: sampleCards,
      left: [sampleCards[0], sampleCards[1]],
      up: [sampleCards[2], sampleCards[3], sampleCards[4]],
      down: [],
    },
    swipeOptions: defaultSwipeOptions,
    endCardType: 'grid',
    explanationVisible: false,
    visible: true,
    onCardClick: (cardId, cardUrl, cardPosition) => {
      console.log('Card clicked:', { cardId, cardUrl, cardPosition });
    },
    onShareClick: (rightCardIds, upCardIds) => {
      console.log('Share clicked:', { rightCardIds, upCardIds });
    },
  },
  render: renderContainer,
};

export const WithExplanations: Story = {
  args: {
    cardsByDirection: {
      right: [sampleCards[0], sampleCards[1]],
      left: [sampleCards[2]],
      up: [sampleCards[3]],
      down: [sampleCards[4]],
    },
    swipeOptions: defaultSwipeOptions,
    endCardType: 'list',
    explanationTexts: {
      right: 'These are the products you liked',
      left: 'These are the products you disliked',
      up: 'These are the products you marked as maybe',
      down: 'These are the products you have seen',
    },
    explanationVisible: true,
    visible: true,
    onCardClick: (cardId, cardUrl, cardPosition) => {
      console.log('Card clicked:', { cardId, cardUrl, cardPosition });
    },
    onShareClick: (rightCardIds, upCardIds) => {
      console.log('Share clicked:', { rightCardIds, upCardIds });
    },
  },
  render: renderContainer,
};

export const EmptyStates: Story = {
  args: {
    cardsByDirection: {
      right: [],
      left: [],
      up: [],
      down: [],
    },
    swipeOptions: defaultSwipeOptions,
    endCardType: 'list',
    explanationVisible: false,
    visible: true,
    onCardClick: (cardId, cardUrl, cardPosition) => {
      console.log('Card clicked:', { cardId, cardUrl, cardPosition });
    },
    onShareClick: (rightCardIds, upCardIds) => {
      console.log('Share clicked:', { rightCardIds, upCardIds });
    },
  },
  render: renderContainer,
};

export const PartialDirections: Story = {
  args: {
    cardsByDirection: {
      right: [sampleCards[0], sampleCards[1], sampleCards[2]],
      left: [],
      up: [sampleCards[3]],
      down: [],
    },
    swipeOptions: {
      right: { enabled: true, label: 'Like', gesture: true },
      left: { enabled: false, label: 'Dislike', gesture: true },
      up: { enabled: true, label: 'Maybe', gesture: true },
      down: { enabled: false, label: 'Seen', gesture: true },
    },
    endCardType: 'list',
    explanationVisible: false,
    visible: true,
    onCardClick: (cardId, cardUrl, cardPosition) => {
      console.log('Card clicked:', { cardId, cardUrl, cardPosition });
    },
    onShareClick: (rightCardIds, upCardIds) => {
      console.log('Share clicked:', { rightCardIds, upCardIds });
    },
  },
  render: renderContainer,
};

export const CustomColors: Story = {
  args: {
    cardsByDirection: {
      right: [sampleCards[0], sampleCards[1]],
      left: [sampleCards[2]],
      up: [sampleCards[3]],
      down: [sampleCards[4]],
    },
    swipeOptions: defaultSwipeOptions,
    endCardType: 'list',
    tabsBackgroundColor: '#e3f2fd',
    tabsBorderColor: '#90caf9',
    cardItemBackgroundColor: '#fce4ec',
    cardItemTextColor: '#880e4f',
    contentBackgroundColor: '#f3e5f5',
    explanationVisible: true,
    explanationTexts: {
      right: 'Custom colored summary',
      left: 'With custom colors',
      up: 'For all directions',
      down: 'And explanations',
    },
    visible: true,
    onCardClick: (cardId, cardUrl, cardPosition) => {
      console.log('Card clicked:', { cardId, cardUrl, cardPosition });
    },
    onShareClick: (rightCardIds, upCardIds) => {
      console.log('Share clicked:', { rightCardIds, upCardIds });
    },
  },
  render: renderContainer,
};

export const Hidden: Story = {
  args: {
    cardsByDirection: {
      right: [sampleCards[0], sampleCards[1]],
      left: [sampleCards[2]],
      up: [sampleCards[3]],
      down: [sampleCards[4]],
    },
    swipeOptions: defaultSwipeOptions,
    endCardType: 'list',
    visible: false,
    onCardClick: (cardId, cardUrl, cardPosition) => {
      console.log('Card clicked:', { cardId, cardUrl, cardPosition });
    },
    onShareClick: (rightCardIds, upCardIds) => {
      console.log('Share clicked:', { rightCardIds, upCardIds });
    },
  },
  render: renderContainer,
};

export const WithoutShareButton: Story = {
  args: {
    cardsByDirection: {
      right: [sampleCards[0], sampleCards[1]],
      left: [sampleCards[2]],
      up: [sampleCards[3]],
      down: [sampleCards[4]],
    },
    swipeOptions: defaultSwipeOptions,
    endCardType: 'list',
    explanationVisible: false,
    visible: true,
    onCardClick: (cardId, cardUrl, cardPosition) => {
      console.log('Card clicked:', { cardId, cardUrl, cardPosition });
    },
    // No onShareClick provided, so share button won't render
  },
  render: renderContainer,
};
