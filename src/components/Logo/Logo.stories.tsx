import type { Meta, StoryObj } from '@storybook/react-vite';
import React from 'react';
import { Logo, LogoProps } from './Logo';
import { Positioned } from '../Positioned/Positioned';
import { LogoUIConfig } from '../../types/FeedUIConfig';
import { defaultLogoUIConfig } from '../../../storybook/fixtures';

const meta: Meta<typeof Logo> = {
  title: 'Components/Logo',
  component: Logo,
  parameters: {
    layout: 'padded',
  },
  tags: ['autodocs'],
  argTypes: {
    // Hide the main config object from controls - we'll use individual properties
    logoUIConfig: {
      table: {
        disable: true,
      },
    },
    // Logo UI Config controls
    logoEnabled: {
      name: 'Logo: Enabled',
      control: 'boolean',
      defaultValue: true,
      table: {
        category: 'Logo Config',
      },
    },
    logoUrl: {
      name: 'Logo: URL',
      control: 'text',
      defaultValue: 'https://picsum.photos/150/150?random=1',
      table: {
        category: 'Logo Config',
      },
    },
    logoSize: {
      name: 'Logo: Size',
      control: { type: 'number', min: 0, max: 800, step: 1 },
      defaultValue: 150,
      table: {
        category: 'Logo Config',
      },
    },
    logoPositionX: {
      name: 'Logo: Position X (%)',
      control: { type: 'number', min: 0, max: 100, step: 1 },
      defaultValue: 15,
      table: {
        category: 'Logo Config',
      },
    },
    logoPositionY: {
      name: 'Logo: Position Y (%)',
      control: { type: 'number', min: 0, max: 100, step: 1 },
      defaultValue: 15,
      table: {
        category: 'Logo Config',
      },
    },
    logoAutoHideTimeout: {
      name: 'Logo: Auto Hide Timeout (ms)',
      control: { type: 'number', min: 0, max: 10000, step: 100 },
      defaultValue: 3000,
      table: {
        category: 'Logo Config',
      },
    },
    visible: {
      control: 'boolean',
      description: 'Whether the logo is visible',
    }
  } as any,
};

export default meta;
type Story = StoryObj<typeof Logo>;

// Extended args type to include custom control properties
type ExtendedLogoArgs = LogoProps & {
  logoEnabled?: boolean;
  logoUrl?: string;
  logoSize?: number;
  logoPositionX?: number;
  logoPositionY?: number;
  logoAutoHideTimeout?: number;
};

const storyDefaultLogoUIConfig: LogoUIConfig = {
  ...defaultLogoUIConfig,
  url: 'https://picsum.photos/150/150?random=1',
  size: 150,
  autoHideTimeout: 3000,
};

// Wrapper component for interactive stories
const LogoWrapper = (args: ExtendedLogoArgs) => {
  // Build logoUIConfig from individual args or use provided config
  const logoUIConfig: LogoUIConfig = args.logoUIConfig || {
    enabled: args.logoEnabled ?? storyDefaultLogoUIConfig.enabled,
    url: args.logoUrl ?? storyDefaultLogoUIConfig.url,
    size: args.logoSize ?? storyDefaultLogoUIConfig.size,
    positionX: args.logoPositionX ?? storyDefaultLogoUIConfig.positionX,
    positionY: args.logoPositionY ?? storyDefaultLogoUIConfig.positionY,
    autoHideTimeout: args.logoAutoHideTimeout ?? storyDefaultLogoUIConfig.autoHideTimeout,
  };

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '400px',
        backgroundColor: '#1a1a1a',
        backgroundImage:
          'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        borderRadius: '8px',
        overflow: 'hidden',
      }}
    >
      {logoUIConfig.enabled && (
        <Positioned
          x={`${logoUIConfig.positionX}%`}
          y={`${logoUIConfig.positionY}%`}
          centered
          zIndex={100}
        >
          <Logo
            logoUIConfig={logoUIConfig}
            visible={args.visible ?? true}
            className={args.className}
          />
        </Positioned>
      )}
    </div>
  );
};

export const Default: Story = {
  render: (args) => <LogoWrapper {...args} />,
  args: {
    logoEnabled: true,
    logoUrl: 'https://picsum.photos/150/150?random=1',
    logoSize: 150,
    logoPositionX: 15,
    logoPositionY: 15,
    logoAutoHideTimeout: 3000,
    visible: true
  } as any,
};

export const Hidden: Story = {
  render: (args) => <LogoWrapper {...args} />,
  args: {
    logoEnabled: true,
    logoUrl: 'https://picsum.photos/150/150?random=6',
    logoSize: 150,
    logoPositionX: 15,
    logoPositionY: 15,
    logoAutoHideTimeout: 3000,
    visible: false
  } as any,
};

export const Disabled: Story = {
  render: (args) => <LogoWrapper {...args} />,
  args: {
    logoEnabled: false,
    logoUrl: 'https://picsum.photos/150/150?random=7',
    logoSize: 150,
    logoPositionX: 15,
    logoPositionY: 15,
    logoAutoHideTimeout: 3000,
    visible: true
  } as any,
};

export const LargeLogo: Story = {
  render: (args) => <LogoWrapper {...args} />,
  args: {
    logoEnabled: true,
    logoUrl: 'https://picsum.photos/300/300?random=8',
    logoSize: 300,
    logoPositionX: 15,
    logoPositionY: 15,
    logoAutoHideTimeout: 3000,
    visible: true
  } as any,
};
