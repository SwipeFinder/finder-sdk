import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import React from 'react';
import { SwippingJourney, SwippingJourneyProps } from './SwippingJourney';
import { defaultFeedUIConfig, sampleCards, sampleCategories } from '../../../storybook/fixtures';
import { StoryFrame, WithFinderProviders } from '../../../storybook/story-helpers';

const meta: Meta<typeof SwippingJourney> = {
  title: 'Containers/SwippingJourney',
  component: SwippingJourney,
  parameters: {
    layout: 'padded',
  },
  tags: ['autodocs'],
  decorators: [(Story) => (
    <WithFinderProviders finder={defaultFeedUIConfig} cards={sampleCards} categories={sampleCategories}>
      <Story />
    </WithFinderProviders>
  )],
};

export default meta;
type Story = StoryObj<typeof SwippingJourney>;

const renderContainer = (args: SwippingJourneyProps) => (
  <StoryFrame>
    <SwippingJourney {...args} />
  </StoryFrame>
);

export const Default: Story = {
  render: renderContainer,
  args: {
    finderUiConfig: defaultFeedUIConfig,
    summaryEnabled: true,
    onAllCardsSwiped: fn(),
    onSummaryCardClick: fn(),
    onSummaryShareClick: fn(),
  },
};

export const SummaryDisabled: Story = {
  render: renderContainer,
  args: {
    finderUiConfig: defaultFeedUIConfig,
    summaryEnabled: false,
    onAllCardsSwiped: fn(),
    onSummaryCardClick: fn(),
    onSummaryShareClick: fn(),
  },
};

export const GridSummary: Story = {
  render: renderContainer,
  args: {
    finderUiConfig: {
      ...defaultFeedUIConfig,
      summary: {
        ...defaultFeedUIConfig.summary,
        endCardType: 'grid',
      },
    },
    summaryEnabled: true,
    onAllCardsSwiped: fn(),
    onSummaryCardClick: fn(),
    onSummaryShareClick: fn(),
  },
};

export const WithExplanations: Story = {
  render: renderContainer,
  args: {
    finderUiConfig: {
      ...defaultFeedUIConfig,
      summary: {
        ...defaultFeedUIConfig.summary,
        explanationVisible: true,
      },
    },
    summaryEnabled: true,
    onAllCardsSwiped: fn(),
    onSummaryCardClick: fn(),
    onSummaryShareClick: fn(),
  },
};

export const CustomSummaryColors: Story = {
  render: renderContainer,
  args: {
    finderUiConfig: {
      ...defaultFeedUIConfig,
      summary: {
        ...defaultFeedUIConfig.summary,
        tabsBackgroundColor: '#e3f2fd',
        tabsBorderColor: '#90caf9',
        cardItemBackgroundColor: '#fce4ec',
        cardItemTextColor: '#880e4f',
        contentBackgroundColor: '#f3e5f5',
      },
    },
    summaryEnabled: true,
    onAllCardsSwiped: fn(),
    onSummaryCardClick: fn(),
    onSummaryShareClick: fn(),
  },
};
