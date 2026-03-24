import type { Meta, StoryObj } from '@storybook/react';
import React from 'react';
import { MainBootstrap, MainBootstrapProps } from './MainBootstrap';
import { Card } from '../../types/card';
import { DataService } from '../../services/DataService';
import { MonitorService } from '../../services/MonitorService';
import { FinderUIConfig } from '../../types/FeedUIConfig';
import { Category } from '../../types/category';

const meta: Meta<typeof MainBootstrap> = {
  title: 'Containers/MainBootstrap',
  component: MainBootstrap,
  parameters: {
    layout: 'padded',
  },
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof MainBootstrap>;

const sampleCards: Card[] = [
  {
    id: '1',
    type: 'image',
    title: 'Card 1',
    imageUrl: 'https://picsum.photos/300/600?random=1',
    url: 'https://example.com/1',
    position: 1,
  },
  {
    id: '2',
    type: 'image',
    title: 'Card 2',
    imageUrl: 'https://picsum.photos/300/600?random=2',
    url: 'https://example.com/2',
    position: 2,
  },
  {
    id: '3',
    type: 'video',
    title: 'Card 3 - Video',
    videoUrl: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
    videoThumbnail: 'https://image.mux.com/x36xhzz/thumbnail.jpg',
    url: 'https://example.com/3',
    position: 3,
  },
  {
    id: '4',
    type: 'image',
    title: 'Card 4',
    imageUrl: 'https://picsum.photos/300/600?random=4',
    url: 'https://example.com/4',
    position: 4,
  },
  {
    id: '5',
    type: 'video',
    title: 'Card 5 - Video',
    videoUrl: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
    videoThumbnail: 'https://image.mux.com/x36xhzz/thumbnail.jpg',
    url: 'https://example.com/5',
    position: 5,
  },
];

const sampleCategories: Category[] = [
  { id: 'fashion', name: 'Fashion' },
  { id: 'tech', name: 'Tech' },
  { id: 'home', name: 'Home' },
];

const sampleFinder: FinderUIConfig = {
  initialVolume: 0.5,
  volumeControl: { enabled: true, size: 40, position: 'top-right', volumeControl: true },
  summary: {
    enabled: true,
    endCardType: 'list',
    explanationVisible: true,
    explanationTexts: { right: 'Liked', left: 'Passed', up: 'Saved', down: 'Seen' },
    tabsBackgroundColor: '#f5f5f5',
    tabsBorderColor: '#e0e0e0',
    cardItemBackgroundColor: '#F2F2F2',
    cardItemTextColor: '#181818',
    contentBackgroundColor: '#ffffff',
    className: '',
  },
  history: {
    enabled: true,
    buttonSize: 40,
    buttonColor: '#415c77',
    tooltipText: 'History',
    tooltipTextSize: 12,
    tooltipTextColor: '#000000',
    tooltipBackgroundColor: '#FFFFFF',
    tooltipTimeout: 3000,
    buttonBottomPosition: 20,
    buttonLeftPosition: 50,
    drawerHeight: 70,
    drawerMaxHeight: 90,
    drawerCloseButtonText: 'Close',
    drawerItemBackgroundColor: '#F2F2F2',
    drawerItemTextColor: '#181818',
    drawerContentBackgroundColor: '#ffffff',
    drawerTabsBackgroundColor: '#f5f5f5',
    drawerTabsBorderColor: '#e0e0e0',
    drawerEndCardType: 'list',
  },
  filters: {
    enabled: true,
    buttonText: 'Filters',
    buttonColor: '#415c77',
    buttonLeftPosition: 50,
    buttonBottomPosition: 12,
    iconSize: 16,
    textColor: '#FFFFFF',
    showIcon: true,
    drawerCloseButtonText: 'Close',
    drawerCategoriesTitle: 'Categories',
  },
  cardsCounter: {
    enabled: true,
    text: 'Cards',
    textSize: 12,
    positionBottom: 95,
    positionLeft: 5,
  },
  logo: {
    enabled: true,
    url: 'https://picsum.photos/100/100?random=logo',
    size: 72,
    positionX: 85,
    positionY: 10,
    autoHideTimeout: 0,
  },
  navigation: {
    type: 'vertical-emojis',
    options: {
      right: { enabled: true, gesture: true, label: 'LIKE' },
      left: { enabled: true, gesture: true, label: 'NOPE' },
      up: { enabled: true, gesture: true, label: 'SAVE' },
      down: { enabled: true, gesture: true, label: 'SEEN' },
    },
    size: 50,
    backgroundColor: '#FFFFFF',
    textColor: '#000000',
    textSize: 12,
    buttonsSpread: 100,
    positionRight: 8,
    positionTop: 50,
  },
  navigationDemoTooltip: {
    enabled: true,
    text: 'Try swiping',
    textColor: '#111111',
    textSize: 12,
    backgroundColor: '#ffffff',
    timeout: 3000,
    keep: false,
    bottomOffset: 16,
  },
  card: {
    title: { enabled: true, textSize: 22, positionBottom: 16 },
    gradient: {
      type: 'bottom',
      color: 'linear-gradient(180deg, rgba(0,0,0,0) 20%, rgba(0,0,0,0.7) 100%)',
    },
  },
};

class StoryDataService extends DataService {
  override async loadFinderFromApi() {
    return {
      finder: sampleFinder,
      cards: sampleCards,
      categories: sampleCategories,
    };
  }
}

class StoryMonitorService extends MonitorService {
  override sendEvent(): void {
    // no-op for stories
  }
}

const renderContainer = (args: MainBootstrapProps) => (
  <div style={{ width: '300px', height: '600px', border: '1px solid #ccc', borderRadius: '8px', overflow: 'hidden', position: 'relative' }}>
    <MainBootstrap {...args} />
  </div>
);

const baseArgs: MainBootstrapProps = {
  monitorService: new StoryMonitorService(),
  dataService: new StoryDataService(),
  backendUrl: 'https://api.example.com',
  finderId: 'storybook-finder',
};

export const Default: Story = {
  render: renderContainer,
  args: baseArgs,
};

export const WithCustomFinderId: Story = {
  render: renderContainer,
  args: {
    ...baseArgs,
    finderId: 'storybook-finder-custom',
  },
};

export const WithCustomBackendUrl: Story = {
  render: renderContainer,
  args: {
    ...baseArgs,
    backendUrl: 'https://staging-api.example.com',
  },
};

export const WithCustomClassName: Story = {
  render: renderContainer,
  args: {
    ...baseArgs,
    className: 'storybook-main-bootstrap',
  },
};
