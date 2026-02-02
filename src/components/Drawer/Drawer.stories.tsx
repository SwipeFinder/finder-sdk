import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { Drawer } from './Drawer';
import { Creation } from '../../lib/types';

const meta: Meta<typeof Drawer> = {
  title: 'Components/Drawer',
  component: Drawer,
  parameters: {
    layout: 'fullscreen',
  },
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof Drawer>;

// Sample creation object
const sampleCreation: Creation = {
  _id: '1',
  name: 'Sample Creation',
  type: 'swipe',
  defaultMode: 'active' as any,
  swipeOptions: {
    right: { enabled: true, label: 'Like', gesture: true },
    left: { enabled: true, label: 'Dislike', gesture: true },
    up: { enabled: true, label: 'Maybe', gesture: true },
    down: { enabled: true, label: 'Seen', gesture: true },
  },
  enableFilters: false,
  enableLocalHistory: true,
  enableSmallEmoji: false,
  size: '300x600',
  localHistoryButtonColor: '#000000',
  localHistoryButtonSize: 24,
  localHistoryButtonPosition: 20,
  enableSwiping: true,
  swipedTooltipText: 'Swiped',
  activeModeStyle: 'default',
  innerGradient: 'linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.8) 100%)',
  innerGradientColor: '#000000',
  cardButtonPosition: 20,
  cardButtonBackgroundColor: '#ff6b6b',
  cardButtonBackgroundColorTransition: '#ee5a52',
  cardButtonTextColor: '#ffffff',
  summaryTabsBackgroundColor: '#ffffff',
  summaryTabsBorderColor: '#e0e0e0',
  summaryCardItemBackgroundColor: '#f2f2f2',
  summaryCardItemTextColor: '#181818',
  summaryContentBackgroundColor: '#ffffff',
  cardButtonFontSize: 16,
  enableCardsCounter: true,
  cardsCounterPosition: 20,
  cardsCounterText: 'Cards',
  endCardTitle: 'End',
  endCardType: 'default',
  cardTitleSize: 24,
  cardTitlePosition: 20,
  emojiButtonSize: 50,
  emojiButtonsVerticalPosition: 50,
  emojiButtonsHorizontalPosition: 20,
  filtersPosition: 20,
  texts: {
    _id: '1',
    close: 'Close',
  },
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  __v: 0,
};

// Wrapper component to manage drawer state
const DrawerWrapper = (args: any) => {
  const [isOpen, setIsOpen] = useState(args.isOpen || false);

  return (
    <div style={{ position: 'relative', height: '100vh', width: '100%' }}>
      <button
        onClick={() => setIsOpen(true)}
        style={{
          padding: '12px 24px',
          margin: '20px',
          fontSize: '16px',
          cursor: 'pointer',
          backgroundColor: '#007bff',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
        }}
      >
        Open Drawer
      </button>
      <Drawer {...args} isOpen={isOpen} onClose={() => setIsOpen(false)}>
        {args.children || (
          <div>
            <h2 style={{ marginTop: 0 }}>Drawer Content</h2>
            <p>This is the drawer content area. You can put any content here.</p>
            <p>
              Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do
              eiusmod tempor incididunt ut labore et dolore magna aliqua.
            </p>
            <p>
              Ut enim ad minim veniam, quis nostrud exercitation ullamco
              laboris nisi ut aliquip ex ea commodo consequat.
            </p>
          </div>
        )}
      </Drawer>
    </div>
  );
};

export const Default: Story = {
  render: (args) => <DrawerWrapper {...args} />,
  args: {
    isOpen: false,
    height: '50%',
    showHandle: true,
    showCloseButton: true,
    creation: sampleCreation,
  },
};

export const CustomHeight: Story = {
  render: (args) => <DrawerWrapper {...args} />,
  args: {
    isOpen: false,
    height: '70%',
    showHandle: true,
    showCloseButton: true,
    creation: sampleCreation,
  },
};

export const NoHandle: Story = {
  render: (args) => <DrawerWrapper {...args} />,
  args: {
    isOpen: false,
    height: '50%',
    showHandle: false,
    showCloseButton: true,
    creation: sampleCreation,
  },
};

export const NoCloseButton: Story = {
  render: (args) => <DrawerWrapper {...args} />,
  args: {
    isOpen: false,
    height: '50%',
    showHandle: true,
    showCloseButton: false,
    creation: sampleCreation,
  },
};

export const CustomClassName: Story = {
  render: (args) => <DrawerWrapper {...args} />,
  args: {
    isOpen: false,
    height: '50%',
    showHandle: true,
    showCloseButton: true,
    className: 'drawer-history',
    creation: sampleCreation,
  },
};

export const WithMaxHeight: Story = {
  render: (args) => <DrawerWrapper {...args} />,
  args: {
    isOpen: false,
    height: 'auto',
    maxHeight: '600px',
    showHandle: true,
    showCloseButton: true,
    creation: sampleCreation,
  },
};

export const LongContent: Story = {
  render: (args) => (
    <DrawerWrapper
      {...args}
      children={
        <div>
          <h2 style={{ marginTop: 0 }}>Long Content Example</h2>
          {Array.from({ length: 20 }, (_, i) => (
            <p key={i}>
              Paragraph {i + 1}: Lorem ipsum dolor sit amet, consectetur
              adipiscing elit. Sed do eiusmod tempor incididunt ut labore et
              dolore magna aliqua.
            </p>
          ))}
        </div>
      }
    />
  ),
  args: {
    isOpen: false,
    height: '60%',
    showHandle: true,
    showCloseButton: true,
    creation: sampleCreation,
  },
};
