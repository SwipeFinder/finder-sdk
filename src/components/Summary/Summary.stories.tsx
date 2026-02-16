import type { Meta, StoryObj } from '@storybook/react';
import { Summary, SummaryProps } from './Summary';
import { Card } from '../../types/card';
import { NavigationUIConfig, SummaryUIConfig } from '../../types/FeedUIConfig';

const meta: Meta<typeof Summary> = {
  title: 'Components/Summary',
  component: Summary,
  parameters: {
    layout: 'padded',
  },
  tags: ['autodocs'],
  argTypes: {
    // Hide the main config objects from controls - we'll use individual properties
    summaryUIConfig: {
      table: {
        disable: true,
      },
    },
    navigationUIConfig: {
      table: {
        disable: true,
      },
    },
    // Summary UI Config controls
    summaryEndCardType: {
      name: 'Summary: End Card Type',
      control: 'select',
      options: ['list', 'grid'],
      defaultValue: 'list',
      table: {
        category: 'Summary Config',
      },
    },
    summaryExplanationVisible: {
      name: 'Summary: Explanation Visible',
      control: 'boolean',
      defaultValue: false,
      table: {
        category: 'Summary Config',
      },
    },
    summaryTabsBackgroundColor: {
      name: 'Summary: Tabs Background Color',
      control: 'color',
      defaultValue: '#f5f5f5',
      table: {
        category: 'Summary Config',
      },
    },
    summaryTabsBorderColor: {
      name: 'Summary: Tabs Border Color',
      control: 'color',
      defaultValue: '#e0e0e0',
      table: {
        category: 'Summary Config',
      },
    },
    summaryCardItemBackgroundColor: {
      name: 'Summary: Card Item Background Color',
      control: 'color',
      defaultValue: '#F2F2F2',
      table: {
        category: 'Summary Config',
      },
    },
    summaryCardItemTextColor: {
      name: 'Summary: Card Item Text Color',
      control: 'color',
      defaultValue: '#181818',
      table: {
        category: 'Summary Config',
      },
    },
    summaryContentBackgroundColor: {
      name: 'Summary: Content Background Color',
      control: 'color',
      defaultValue: '#ffffff',
      table: {
        category: 'Summary Config',
      },
    },
    summaryExplanationTextRight: {
      name: 'Summary: Explanation Text (Right)',
      control: 'text',
      defaultValue: '',
      table: {
        category: 'Summary Config',
      },
    },
    summaryExplanationTextLeft: {
      name: 'Summary: Explanation Text (Left)',
      control: 'text',
      defaultValue: '',
      table: {
        category: 'Summary Config',
      },
    },
    summaryExplanationTextUp: {
      name: 'Summary: Explanation Text (Up)',
      control: 'text',
      defaultValue: '',
      table: {
        category: 'Summary Config',
      },
    },
    summaryExplanationTextDown: {
      name: 'Summary: Explanation Text (Down)',
      control: 'text',
      defaultValue: '',
      table: {
        category: 'Summary Config',
      },
    },
    // Navigation Options controls
    navRightEnabled: {
      name: 'Navigation: Right Enabled',
      control: 'boolean',
      defaultValue: true,
      table: {
        category: 'Navigation Options',
      },
    },
    navRightLabel: {
      name: 'Navigation: Right Label',
      control: 'text',
      defaultValue: 'Like',
      table: {
        category: 'Navigation Options',
      },
    },
    navLeftEnabled: {
      name: 'Navigation: Left Enabled',
      control: 'boolean',
      defaultValue: true,
      table: {
        category: 'Navigation Options',
      },
    },
    navLeftLabel: {
      name: 'Navigation: Left Label',
      control: 'text',
      defaultValue: 'Dislike',
      table: {
        category: 'Navigation Options',
      },
    },
    navUpEnabled: {
      name: 'Navigation: Up Enabled',
      control: 'boolean',
      defaultValue: true,
      table: {
        category: 'Navigation Options',
      },
    },
    navUpLabel: {
      name: 'Navigation: Up Label',
      control: 'text',
      defaultValue: 'Maybe',
      table: {
        category: 'Navigation Options',
      },
    },
    navDownEnabled: {
      name: 'Navigation: Down Enabled',
      control: 'boolean',
      defaultValue: true,
      table: {
        category: 'Navigation Options',
      },
    },
    navDownLabel: {
      name: 'Navigation: Down Label',
      control: 'text',
      defaultValue: 'Seen',
      table: {
        category: 'Navigation Options',
      },
    },
  } as any,
};

export default meta;
type Story = StoryObj<typeof Summary>;

// Extended args type to include custom control properties
type ExtendedSummaryArgs = SummaryProps & {
  summaryEndCardType?: 'list' | 'grid';
  summaryExplanationVisible?: boolean;
  summaryTabsBackgroundColor?: string;
  summaryTabsBorderColor?: string;
  summaryCardItemBackgroundColor?: string;
  summaryCardItemTextColor?: string;
  summaryContentBackgroundColor?: string;
  summaryExplanationTextRight?: string;
  summaryExplanationTextLeft?: string;
  summaryExplanationTextUp?: string;
  summaryExplanationTextDown?: string;
  navRightEnabled?: boolean;
  navRightLabel?: string;
  navLeftEnabled?: boolean;
  navLeftLabel?: string;
  navUpEnabled?: boolean;
  navUpLabel?: string;
  navDownEnabled?: boolean;
  navDownLabel?: string;
};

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

// Static cardsByDirection - same for all stories
const staticCardsByDirection = {
  right: [sampleCards[0], sampleCards[1]],
  left: [sampleCards[2]],
  up: [sampleCards[3]],
  down: [sampleCards[4]],
};

// Preset navigationUIConfig - options can be easily changed
const defaultNavigationUIConfig: NavigationUIConfig = {
  type: 'vertical-emojis',
  options: {
    right: { enabled: true, label: 'Like', gesture: true },
    left: { enabled: true, label: 'Dislike', gesture: true },
    up: { enabled: true, label: 'Maybe', gesture: true },
    down: { enabled: true, label: 'Seen', gesture: true },
  },
  size: 40,
  backgroundColor: '#FFFFFF',
  textColor: '#000000',
  textSize: 12,
  buttonsSpread: 100,
  positionRight: 20,
  positionTop: 20,
};

// Default summaryUIConfig - all values configurable
const defaultSummaryUIConfig: SummaryUIConfig = {
  enabled: true,
  endCardType: 'list',
  explanationVisible: false,
  explanationTexts: {},
  tabsBackgroundColor: '#f5f5f5',
  tabsBorderColor: '#e0e0e0',
  cardItemBackgroundColor: '#F2F2F2',
  cardItemTextColor: '#181818',
  contentBackgroundColor: '#ffffff',
  className: '',
};

const renderContainer = (args: ExtendedSummaryArgs) => {
  // Build summaryUIConfig from individual args or use provided config
  const summaryUIConfig: SummaryUIConfig = args.summaryUIConfig || {
    enabled: defaultSummaryUIConfig.enabled,
    endCardType: args.summaryEndCardType ?? defaultSummaryUIConfig.endCardType,
    explanationVisible: args.summaryExplanationVisible ?? defaultSummaryUIConfig.explanationVisible,
    explanationTexts: {
      right: args.summaryExplanationTextRight || defaultSummaryUIConfig.explanationTexts.right,
      left: args.summaryExplanationTextLeft || defaultSummaryUIConfig.explanationTexts.left,
      up: args.summaryExplanationTextUp || defaultSummaryUIConfig.explanationTexts.up,
      down: args.summaryExplanationTextDown || defaultSummaryUIConfig.explanationTexts.down,
    },
    tabsBackgroundColor: args.summaryTabsBackgroundColor ?? defaultSummaryUIConfig.tabsBackgroundColor,
    tabsBorderColor: args.summaryTabsBorderColor ?? defaultSummaryUIConfig.tabsBorderColor,
    cardItemBackgroundColor: args.summaryCardItemBackgroundColor ?? defaultSummaryUIConfig.cardItemBackgroundColor,
    cardItemTextColor: args.summaryCardItemTextColor ?? defaultSummaryUIConfig.cardItemTextColor,
    contentBackgroundColor: args.summaryContentBackgroundColor ?? defaultSummaryUIConfig.contentBackgroundColor,
    className: defaultSummaryUIConfig.className,
  };
  
  // Build navigationUIConfig from individual args or use provided config
  const navigationUIConfig: NavigationUIConfig = args.navigationUIConfig || {
    type: defaultNavigationUIConfig.type,
    options: {
      right: {
        enabled: args.navRightEnabled ?? defaultNavigationUIConfig.options.right.enabled,
        label: args.navRightLabel ?? defaultNavigationUIConfig.options.right.label,
        gesture: defaultNavigationUIConfig.options.right.gesture,
      },
      left: {
        enabled: args.navLeftEnabled ?? defaultNavigationUIConfig.options.left.enabled,
        label: args.navLeftLabel ?? defaultNavigationUIConfig.options.left.label,
        gesture: defaultNavigationUIConfig.options.left.gesture,
      },
      up: {
        enabled: args.navUpEnabled ?? defaultNavigationUIConfig.options.up.enabled,
        label: args.navUpLabel ?? defaultNavigationUIConfig.options.up.label,
        gesture: defaultNavigationUIConfig.options.up.gesture,
      },
      down: {
        enabled: args.navDownEnabled ?? defaultNavigationUIConfig.options.down.enabled,
        label: args.navDownLabel ?? defaultNavigationUIConfig.options.down.label,
        gesture: defaultNavigationUIConfig.options.down.gesture,
      },
    },
    size: defaultNavigationUIConfig.size,
    backgroundColor: defaultNavigationUIConfig.backgroundColor,
    textColor: defaultNavigationUIConfig.textColor,
    textSize: defaultNavigationUIConfig.textSize,
    buttonsSpread: defaultNavigationUIConfig.buttonsSpread,
    positionRight: defaultNavigationUIConfig.positionRight,
    positionTop: defaultNavigationUIConfig.positionTop,
  };

  return (
    <div style={{ width: '100%', height: '600px' }}>
      <Summary
        cardsByDirection={args.cardsByDirection ?? staticCardsByDirection}
        navigationUIConfig={navigationUIConfig}
        summaryUIConfig={summaryUIConfig}
        onCardClick={args.onCardClick}
        onShareClick={args.onShareClick}
        visible={args.visible ?? true}
        className={args.className}
      />
    </div>
  );
};

export const Default: Story = {
  args: {
    cardsByDirection: staticCardsByDirection,
    visible: true,
    // Summary config defaults
    summaryEndCardType: 'list',
    summaryExplanationVisible: false,
    summaryTabsBackgroundColor: '#f5f5f5',
    summaryTabsBorderColor: '#e0e0e0',
    summaryCardItemBackgroundColor: '#F2F2F2',
    summaryCardItemTextColor: '#181818',
    summaryContentBackgroundColor: '#ffffff',
    summaryExplanationTextRight: '',
    summaryExplanationTextLeft: '',
    summaryExplanationTextUp: '',
    summaryExplanationTextDown: '',
    // Navigation options defaults
    navRightEnabled: true,
    navRightLabel: 'Like',
    navLeftEnabled: true,
    navLeftLabel: 'Dislike',
    navUpEnabled: true,
    navUpLabel: 'Maybe',
    navDownEnabled: true,
    navDownLabel: 'Seen',
    onCardClick: (cardId: string | undefined, cardUrl: string | undefined, cardPosition: number | undefined) => {
      console.log('Card clicked:', { cardId, cardUrl, cardPosition });
    },
    onShareClick: (rightCardIds: string[], upCardIds: string[]) => {
      console.log('Share clicked:', { rightCardIds, upCardIds });
    },
  } as any,
  render: renderContainer,
};

export const GridLayout: Story = {
  args: {
    cardsByDirection: staticCardsByDirection,
    visible: true,
    summaryEndCardType: 'grid',
    summaryExplanationVisible: false,
    summaryTabsBackgroundColor: '#f5f5f5',
    summaryTabsBorderColor: '#e0e0e0',
    summaryCardItemBackgroundColor: '#F2F2F2',
    summaryCardItemTextColor: '#181818',
    summaryContentBackgroundColor: '#ffffff',
    navRightEnabled: true,
    navRightLabel: 'Like',
    navLeftEnabled: true,
    navLeftLabel: 'Dislike',
    navUpEnabled: true,
    navUpLabel: 'Maybe',
    navDownEnabled: true,
    navDownLabel: 'Seen',
    onCardClick: (cardId: string | undefined, cardUrl: string | undefined, cardPosition: number | undefined) => {
      console.log('Card clicked:', { cardId, cardUrl, cardPosition });
    },
    onShareClick: (rightCardIds: string[], upCardIds: string[]) => {
      console.log('Share clicked:', { rightCardIds, upCardIds });
    },
  } as any,
  render: renderContainer,
};

export const WithExplanations: Story = {
  args: {
    cardsByDirection: staticCardsByDirection,
    visible: true,
    summaryEndCardType: 'list',
    summaryExplanationVisible: true,
    summaryExplanationTextRight: 'These are the products you liked',
    summaryExplanationTextLeft: 'These are the products you disliked',
    summaryExplanationTextUp: 'These are the products you marked as maybe',
    summaryExplanationTextDown: 'These are the products you have seen',
    summaryTabsBackgroundColor: '#f5f5f5',
    summaryTabsBorderColor: '#e0e0e0',
    summaryCardItemBackgroundColor: '#F2F2F2',
    summaryCardItemTextColor: '#181818',
    summaryContentBackgroundColor: '#ffffff',
    navRightEnabled: true,
    navRightLabel: 'Like',
    navLeftEnabled: true,
    navLeftLabel: 'Dislike',
    navUpEnabled: true,
    navUpLabel: 'Maybe',
    navDownEnabled: true,
    navDownLabel: 'Seen',
    onCardClick: (cardId: string | undefined, cardUrl: string | undefined, cardPosition: number | undefined) => {
      console.log('Card clicked:', { cardId, cardUrl, cardPosition });
    },
    onShareClick: (rightCardIds: string[], upCardIds: string[]) => {
      console.log('Share clicked:', { rightCardIds, upCardIds });
    },
  } as any,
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
    visible: true,
    summaryEndCardType: 'list',
    summaryExplanationVisible: false,
    summaryTabsBackgroundColor: '#f5f5f5',
    summaryTabsBorderColor: '#e0e0e0',
    summaryCardItemBackgroundColor: '#F2F2F2',
    summaryCardItemTextColor: '#181818',
    summaryContentBackgroundColor: '#ffffff',
    navRightEnabled: true,
    navRightLabel: 'Like',
    navLeftEnabled: true,
    navLeftLabel: 'Dislike',
    navUpEnabled: true,
    navUpLabel: 'Maybe',
    navDownEnabled: true,
    navDownLabel: 'Seen',
    onCardClick: (cardId: string | undefined, cardUrl: string | undefined, cardPosition: number | undefined) => {
      console.log('Card clicked:', { cardId, cardUrl, cardPosition });
    },
    onShareClick: (rightCardIds: string[], upCardIds: string[]) => {
      console.log('Share clicked:', { rightCardIds, upCardIds });
    },
  } as any,
  render: renderContainer,
};

export const PartialDirections: Story = {
  args: {
    cardsByDirection: staticCardsByDirection,
    visible: true,
    summaryEndCardType: 'list',
    summaryExplanationVisible: false,
    summaryTabsBackgroundColor: '#f5f5f5',
    summaryTabsBorderColor: '#e0e0e0',
    summaryCardItemBackgroundColor: '#F2F2F2',
    summaryCardItemTextColor: '#181818',
    summaryContentBackgroundColor: '#ffffff',
    navRightEnabled: true,
    navRightLabel: 'Like',
    navLeftEnabled: false,
    navLeftLabel: 'Dislike',
    navUpEnabled: true,
    navUpLabel: 'Maybe',
    navDownEnabled: false,
    navDownLabel: 'Seen',
    onCardClick: (cardId: string | undefined, cardUrl: string | undefined, cardPosition: number | undefined) => {
      console.log('Card clicked:', { cardId, cardUrl, cardPosition });
    },
    onShareClick: (rightCardIds: string[], upCardIds: string[]) => {
      console.log('Share clicked:', { rightCardIds, upCardIds });
    },
  } as any,
  render: renderContainer,
};

export const CustomColors: Story = {
  args: {
    cardsByDirection: staticCardsByDirection,
    visible: true,
    summaryEndCardType: 'list',
    summaryExplanationVisible: true,
    summaryTabsBackgroundColor: '#e3f2fd',
    summaryTabsBorderColor: '#90caf9',
    summaryCardItemBackgroundColor: '#fce4ec',
    summaryCardItemTextColor: '#880e4f',
    summaryContentBackgroundColor: '#f3e5f5',
    summaryExplanationTextRight: 'Custom colored summary',
    summaryExplanationTextLeft: 'With custom colors',
    summaryExplanationTextUp: 'For all directions',
    summaryExplanationTextDown: 'And explanations',
    navRightEnabled: true,
    navRightLabel: 'Like',
    navLeftEnabled: true,
    navLeftLabel: 'Dislike',
    navUpEnabled: true,
    navUpLabel: 'Maybe',
    navDownEnabled: true,
    navDownLabel: 'Seen',
    onCardClick: (cardId: string | undefined, cardUrl: string | undefined, cardPosition: number | undefined) => {
      console.log('Card clicked:', { cardId, cardUrl, cardPosition });
    },
    onShareClick: (rightCardIds: string[], upCardIds: string[]) => {
      console.log('Share clicked:', { rightCardIds, upCardIds });
    },
  } as any,
  render: renderContainer,
};

export const Hidden: Story = {
  args: {
    cardsByDirection: staticCardsByDirection,
    visible: false,
    summaryEndCardType: 'list',
    summaryExplanationVisible: false,
    summaryTabsBackgroundColor: '#f5f5f5',
    summaryTabsBorderColor: '#e0e0e0',
    summaryCardItemBackgroundColor: '#F2F2F2',
    summaryCardItemTextColor: '#181818',
    summaryContentBackgroundColor: '#ffffff',
    navRightEnabled: true,
    navRightLabel: 'Like',
    navLeftEnabled: true,
    navLeftLabel: 'Dislike',
    navUpEnabled: true,
    navUpLabel: 'Maybe',
    navDownEnabled: true,
    navDownLabel: 'Seen',
    onCardClick: (cardId: string | undefined, cardUrl: string | undefined, cardPosition: number | undefined) => {
      console.log('Card clicked:', { cardId, cardUrl, cardPosition });
    },
    onShareClick: (rightCardIds: string[], upCardIds: string[]) => {
      console.log('Share clicked:', { rightCardIds, upCardIds });
    },
  } as any,
  render: renderContainer,
};

export const WithoutShareButton: Story = {
  args: {
    cardsByDirection: staticCardsByDirection,
    visible: true,
    summaryEndCardType: 'list',
    summaryExplanationVisible: false,
    summaryTabsBackgroundColor: '#f5f5f5',
    summaryTabsBorderColor: '#e0e0e0',
    summaryCardItemBackgroundColor: '#F2F2F2',
    summaryCardItemTextColor: '#181818',
    summaryContentBackgroundColor: '#ffffff',
    navRightEnabled: true,
    navRightLabel: 'Like',
    navLeftEnabled: true,
    navLeftLabel: 'Dislike',
    navUpEnabled: true,
    navUpLabel: 'Maybe',
    navDownEnabled: true,
    navDownLabel: 'Seen',
    onCardClick: (cardId: string | undefined, cardUrl: string | undefined, cardPosition: number | undefined) => {
      console.log('Card clicked:', { cardId, cardUrl, cardPosition });
    },
    // No onShareClick provided, so share button won't render
  } as any,
  render: renderContainer,
};
