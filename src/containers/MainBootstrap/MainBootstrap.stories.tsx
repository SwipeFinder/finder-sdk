import type { Meta, StoryObj } from '@storybook/react-vite';
import React from 'react';
import { MainBootstrap, MainBootstrapProps } from './MainBootstrap';
import { defaultFeedUIConfig, sampleCards, sampleCategories } from '../../../storybook/fixtures';
import { StoryDataService, StoryFrame, StoryMonitorService } from '../../../storybook/story-helpers';
import { FinderUIConfig } from '../../types/FeedUIConfig';
import { Card } from '../../types/card';
import { Category } from '../../types/category';

type StoryArgs = Omit<MainBootstrapProps, 'monitorService' | 'dataService' | 'categories'> & {
  finderConfig: FinderUIConfig;
  cards: Card[];
  storyCategories: Category[];
};

const meta: Meta<StoryArgs> = {
  title: 'Containers/MainBootstrap',
  // Story args swap the services for fixtures (see renderContainer), so they
  // don't match MainBootstrapProps; `component` is only used for docgen here.
  component: MainBootstrap as unknown as React.ComponentType<StoryArgs>,
  parameters: {
    layout: 'padded',
  },
  tags: ['autodocs'],
  argTypes: {
    finderConfig: { control: 'object' },
    cards: { control: 'object' },
    storyCategories: { control: 'object' },
    disableAds: { control: 'boolean' },
  },
};

export default meta;
type Story = StoryObj<StoryArgs>;

const renderContainer = (args: StoryArgs) => {
  const mainBootstrapProps: MainBootstrapProps = {
    backendUrl: args.backendUrl,
    finderId: args.finderId,
    className: args.className,
    monitorService: new StoryMonitorService(),
    dataService: new StoryDataService(args.finderConfig, args.cards, args.storyCategories),
    collectEvents: false,
    disableAds: args.disableAds,
  };

  return (
    <StoryFrame>
      <MainBootstrap {...mainBootstrapProps} />
    </StoryFrame>
  );
};

const baseArgs: StoryArgs = {
  backendUrl: 'https://api.example.com',
  finderId: 'storybook-finder',
  finderConfig: defaultFeedUIConfig,
  cards: sampleCards,
  storyCategories: sampleCategories,
  disableAds: false,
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
