import type { Meta, StoryObj } from '@storybook/react';
import React from 'react';
import { Logo } from './Logo';
import { Positioned } from '../Positioned/Positioned';

const meta: Meta<typeof Logo> = {
  title: 'Components/Logo',
  component: Logo,
  parameters: {
    layout: 'padded',
  },
  tags: ['autodocs'],
  argTypes: {
    logoUrl: {
      control: 'text',
      description: 'Logo image URL',
    },
    logoSize: {
      control: { type: 'range', min: 0, max: 800, step: 1 },
      description: 'Logo size in pixels',
    },
    visible: {
      control: 'boolean',
      description: 'Whether the logo is visible',
    }
  },
};

export default meta;
type Story = StoryObj<typeof Logo>;

export const Default: Story = {
  render: (args) => <Logo {...args} />,
  args: {
    logoUrl: 'https://picsum.photos/150/150?random=1',
    logoSize: 150,
    visible: true
  },
};

export const Hidden: Story = {
  render: (args) => <Logo {...args} />,
  args: {
    logoUrl: 'https://picsum.photos/150/150?random=6',
    logoSize: 150,
    visible: false
  },
};

export const NoUrl: Story = {
  render: (args) => <Logo {...args} />,
  args: {
    logoSize: 150,
    visible: true
  },
};

export const LargeLogo: Story = {
  render: (args) => <Logo {...args} />,
  args: {
    logoUrl: 'https://picsum.photos/300/300?random=8',
    logoSize: 300,
    visible: true
  },
};
