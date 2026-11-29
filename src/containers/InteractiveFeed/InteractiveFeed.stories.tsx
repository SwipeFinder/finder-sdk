import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import React from 'react';
import { InteractiveFeed, InteractiveFeedProps } from './InteractiveFeed';
import { defaultFeedUIConfig, sampleCards, sampleCategories } from '../../../storybook/fixtures';
import { StoryFrame, WithFinderProviders } from '../../../storybook/story-helpers';

const StoryShell: React.FC<InteractiveFeedProps> = (props) => {
  return (
    <StoryFrame>
      <WithFinderProviders
        finder={props.finderUiConfig}
        cards={props.cards}
        categories={props.categories ?? []}
      >
        <InteractiveFeed {...props} />
      </WithFinderProviders>
    </StoryFrame>
  );
};

const baseArgs: InteractiveFeedProps = {
  cards: sampleCards,
  categories: sampleCategories,
  finderUiConfig: defaultFeedUIConfig,
  historyUIConfig: defaultFeedUIConfig.history,
  filtersUIConfig: defaultFeedUIConfig.filters,
  volumeControlUIConfig: defaultFeedUIConfig.volumeControl,
  cardsCounterUIConfig: defaultFeedUIConfig.cardsCounter,
  navigationUIConfig: defaultFeedUIConfig.navigation,
  summaryUIConfig: defaultFeedUIConfig.summary,
  logoUIConfig: defaultFeedUIConfig.logo,
  buttonStyle: 'vertical-emojis',
  maxVisibleCards: 2,
  initialMuted: true,
  onCardSwiped: fn(),
  onAllCardsSwiped: fn(),
  onOpenHistory: fn(),
  onHistoryCardClick: fn(),
  onFilterChange: fn(),
};

const meta: Meta<typeof InteractiveFeed> = {
  title: 'Containers/InteractiveFeed',
  component: InteractiveFeed,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  render: (args) => <StoryShell {...args} />,
};

export default meta;
type Story = StoryObj<typeof InteractiveFeed>;

export const Default: Story = { args: baseArgs };

export const SideEmojisButtons: Story = {
  args: { ...baseArgs, buttonStyle: 'side-emojis' },
};

export const SideArrowsButtons: Story = {
  args: { ...baseArgs, buttonStyle: 'side-arrows' },
};

export const WithoutHistory: Story = {
  args: {
    ...baseArgs,
    finderUiConfig: {
      ...defaultFeedUIConfig,
      history: { ...defaultFeedUIConfig.history, enabled: false },
    },
    historyUIConfig: { ...defaultFeedUIConfig.history, enabled: false },
  },
};

export const WithoutVolumeControl: Story = {
  args: {
    ...baseArgs,
    finderUiConfig: {
      ...defaultFeedUIConfig,
      volumeControl: { ...defaultFeedUIConfig.volumeControl, enabled: false },
    },
    volumeControlUIConfig: { ...defaultFeedUIConfig.volumeControl, enabled: false },
  },
};
