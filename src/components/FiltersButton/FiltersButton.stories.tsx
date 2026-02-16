import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { FiltersButton, FiltersButtonProps } from './FiltersButton';
import { Positioned } from '../Positioned/Positioned';
import { Category } from '../../types/category';
import { FiltersUIConfig } from '../../types/FeedUIConfig';

const meta: Meta<typeof FiltersButton> = {
  title: 'Components/FiltersButton',
  component: FiltersButton,
  parameters: {
    layout: 'padded',
  },
  tags: ['autodocs'],
  argTypes: {
    // Hide the main config object from controls - we'll use individual properties
    filtersUIConfig: {
      table: {
        disable: true,
      },
    },
    // Filters UI Config controls
    filtersEnabled: {
      name: 'Filters: Enabled',
      control: 'boolean',
      defaultValue: true,
      table: {
        category: 'Filters Config',
      },
    },
    filtersButtonText: {
      name: 'Filters: Button Text',
      control: 'text',
      defaultValue: 'Filters',
      table: {
        category: 'Filters Config',
      },
    },
    filtersButtonColor: {
      name: 'Filters: Button Color',
      control: 'color',
      defaultValue: '#415c77',
      table: {
        category: 'Filters Config',
      },
    },
    filtersButtonLeftPosition: {
      name: 'Filters: Button Position Left (%)',
      control: { type: 'number', min: 0, max: 100, step: 1 },
      defaultValue: 50,
      table: {
        category: 'Filters Config',
      },
    },
    filtersButtonBottomPosition: {
      name: 'Filters: Button Position Bottom (%)',
      control: { type: 'number', min: 0, max: 100, step: 1 },
      defaultValue: 20,
      table: {
        category: 'Filters Config',
      },
    },
    filtersIconSize: {
      name: 'Filters: Icon Size',
      control: { type: 'number', min: 0, max: 100, step: 1 },
      defaultValue: 16,
      table: {
        category: 'Filters Config',
      },
    },
    filtersTextColor: {
      name: 'Filters: Text Color',
      control: 'color',
      defaultValue: '#FFFFFF',
      table: {
        category: 'Filters Config',
      },
    },
    filtersShowIcon: {
      name: 'Filters: Show Icon',
      control: 'boolean',
      defaultValue: true,
      table: {
        category: 'Filters Config',
      },
    },
  } as any,
};

export default meta;
type Story = StoryObj<typeof FiltersButton>;

// Extended args type to include custom control properties
type ExtendedFiltersButtonArgs = FiltersButtonProps & {
  filtersEnabled?: boolean;
  filtersButtonText?: string;
  filtersButtonColor?: string;
  filtersButtonLeftPosition?: number;
  filtersButtonBottomPosition?: number;
  filtersIconSize?: number;
  filtersTextColor?: string;
  filtersShowIcon?: boolean;
};

// Default filtersUIConfig - all values configurable
const defaultFiltersUIConfig: FiltersUIConfig = {
  enabled: true,
  buttonText: 'Filters',
  buttonColor: '#415c77',
  buttonLeftPosition: 50,
  buttonBottomPosition: 20,
  iconSize: 16,
  textColor: '#FFFFFF',
  showIcon: true,
  drawerCloseButtonText: 'Close',
  drawerCategoriesTitle: 'Categories',
};

// Sample categories
const sampleCategories: Category[] = [
  { id: '1', name: 'Electronics' },
  { id: '2', name: 'Clothing' },
  { id: '3', name: 'Home & Garden' },
  { id: '4', name: 'Sports' },
  { id: '5', name: 'Books' },
  { id: '6', name: 'Toys' },
];

// Wrapper component for interactive stories
const FiltersButtonWrapper = (args: ExtendedFiltersButtonArgs) => {
  // Build filtersUIConfig from individual args or use provided config
  const filtersUIConfig: FiltersUIConfig = args.filtersUIConfig || {
    enabled: args.filtersEnabled ?? defaultFiltersUIConfig.enabled,
    buttonText: args.filtersButtonText ?? defaultFiltersUIConfig.buttonText,
    buttonColor: args.filtersButtonColor ?? defaultFiltersUIConfig.buttonColor,
    buttonLeftPosition: args.filtersButtonLeftPosition ?? defaultFiltersUIConfig.buttonLeftPosition,
    buttonBottomPosition: args.filtersButtonBottomPosition ?? defaultFiltersUIConfig.buttonBottomPosition,
    iconSize: args.filtersIconSize ?? defaultFiltersUIConfig.iconSize,
    textColor: args.filtersTextColor ?? defaultFiltersUIConfig.textColor,
    showIcon: args.filtersShowIcon ?? defaultFiltersUIConfig.showIcon,
    drawerCloseButtonText: defaultFiltersUIConfig.drawerCloseButtonText,
    drawerCategoriesTitle: defaultFiltersUIConfig.drawerCategoriesTitle,
  };

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '600px',
        backgroundColor: '#f5f5f5',
        borderRadius: '8px',
        overflow: 'hidden',
      }}
    >
      {filtersUIConfig.enabled && (
        <Positioned
          x={`${filtersUIConfig.buttonLeftPosition}%`}
          y={`${100 - filtersUIConfig.buttonBottomPosition}%`}
          centered={filtersUIConfig.buttonLeftPosition === 50}
          zIndex={1000}
        >
          <FiltersButton
            filtersUIConfig={filtersUIConfig}
            onClick={args.onClick}
            className={args.className}
          />
        </Positioned>
      )}
    </div>
  );
};

export const Default: Story = {
  render: (args) => <FiltersButtonWrapper {...args} />,
  args: {
    filtersEnabled: true,
    filtersButtonText: 'Filters',
    filtersButtonColor: '#415c77',
    filtersButtonLeftPosition: 50,
    filtersButtonBottomPosition: 20,
    filtersIconSize: 16,
    filtersTextColor: '#FFFFFF',
    filtersShowIcon: true,
  } as any,
};

export const WithoutIcon: Story = {
  render: (args) => <FiltersButtonWrapper {...args} />,
  args: {
    filtersEnabled: true,
    filtersButtonText: 'Filters',
    filtersButtonColor: '#415c77',
    filtersButtonLeftPosition: 50,
    filtersButtonBottomPosition: 20,
    filtersIconSize: 16,
    filtersTextColor: '#FFFFFF',
    filtersShowIcon: false,
  } as any,
};

export const CustomIconSize: Story = {
  render: (args) => <FiltersButtonWrapper {...args} />,
  args: {
    filtersEnabled: true,
    filtersButtonText: 'Filters',
    filtersButtonColor: '#415c77',
    filtersButtonLeftPosition: 50,
    filtersButtonBottomPosition: 20,
    filtersIconSize: 20,
    filtersTextColor: '#FFFFFF',
    filtersShowIcon: true,
  } as any,
};

export const IconOnly: Story = {
  render: (args) => <FiltersButtonWrapper {...args} />,
  args: {
    filtersEnabled: true,
    filtersButtonText: '',
    filtersButtonColor: '#415c77',
    filtersButtonLeftPosition: 50,
    filtersButtonBottomPosition: 20,
    filtersIconSize: 20,
    filtersTextColor: '#FFFFFF',
    filtersShowIcon: true,
  } as any,
};

export const LeftPosition: Story = {
  render: (args) => <FiltersButtonWrapper {...args} />,
  args: {
    filtersEnabled: true,
    filtersButtonText: 'Filters',
    filtersButtonColor: '#415c77',
    filtersButtonLeftPosition: 0,
    filtersButtonBottomPosition: 20,
    filtersIconSize: 16,
    filtersTextColor: '#FFFFFF',
    filtersShowIcon: true,
  } as any,
};

export const MiddlePosition: Story = {
  render: (args) => <FiltersButtonWrapper {...args} />,
  args: {
    filtersEnabled: true,
    filtersButtonText: 'Filters',
    filtersButtonColor: '#415c77',
    filtersButtonLeftPosition: 50,
    filtersButtonBottomPosition: 20,
    filtersIconSize: 16,
    filtersTextColor: '#FFFFFF',
    filtersShowIcon: true,
  } as any,
};

export const RightPosition: Story = {
  render: (args) => <FiltersButtonWrapper {...args} />,
  args: {
    filtersEnabled: true,
    filtersButtonText: 'Filters',
    filtersButtonColor: '#415c77',
    filtersButtonLeftPosition: 100,
    filtersButtonBottomPosition: 20,
    filtersIconSize: 16,
    filtersTextColor: '#FFFFFF',
    filtersShowIcon: true,
  } as any,
};

export const CustomColor: Story = {
  render: (args) => <FiltersButtonWrapper {...args} />,
  args: {
    filtersEnabled: true,
    filtersButtonText: 'Filters',
    filtersButtonColor: '#ff6b6b',
    filtersButtonLeftPosition: 50,
    filtersButtonBottomPosition: 20,
    filtersIconSize: 16,
    filtersTextColor: '#FFFFFF',
    filtersShowIcon: true,
  } as any,
};

export const CustomPosition: Story = {
  render: (args) => <FiltersButtonWrapper {...args} />,
  args: {
    filtersEnabled: true,
    filtersButtonText: 'Filters',
    filtersButtonColor: '#415c77',
    filtersButtonLeftPosition: 30,
    filtersButtonBottomPosition: 20,
    filtersIconSize: 16,
    filtersTextColor: '#FFFFFF',
    filtersShowIcon: true,
  } as any,
};

export const CustomText: Story = {
  render: (args) => <FiltersButtonWrapper {...args} />,
  args: {
    filtersEnabled: true,
    filtersButtonText: 'Filter Options',
    filtersButtonColor: '#415c77',
    filtersButtonLeftPosition: 50,
    filtersButtonBottomPosition: 20,
    filtersIconSize: 16,
    filtersTextColor: '#FFFFFF',
    filtersShowIcon: true,
  } as any,
};

export const Disabled: Story = {
  render: (args: ExtendedFiltersButtonArgs) => {
    const filtersUIConfig: FiltersUIConfig = args.filtersUIConfig || {
      enabled: args.filtersEnabled ?? false,
      buttonText: args.filtersButtonText ?? defaultFiltersUIConfig.buttonText,
      buttonColor: args.filtersButtonColor ?? defaultFiltersUIConfig.buttonColor,
      buttonLeftPosition: args.filtersButtonLeftPosition ?? defaultFiltersUIConfig.buttonLeftPosition,
      buttonBottomPosition: args.filtersButtonBottomPosition ?? defaultFiltersUIConfig.buttonBottomPosition,
      iconSize: args.filtersIconSize ?? defaultFiltersUIConfig.iconSize,
      textColor: args.filtersTextColor ?? defaultFiltersUIConfig.textColor,
      showIcon: args.filtersShowIcon ?? defaultFiltersUIConfig.showIcon,
      drawerCloseButtonText: defaultFiltersUIConfig.drawerCloseButtonText,
      drawerCategoriesTitle: defaultFiltersUIConfig.drawerCategoriesTitle,
    };

    return (
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '600px',
          backgroundColor: '#f5f5f5',
          borderRadius: '8px',
          overflow: 'hidden',
        }}
      >
        {filtersUIConfig.enabled && (
          <Positioned
            x={`${filtersUIConfig.buttonLeftPosition}%`}
            y={`${100 - filtersUIConfig.buttonBottomPosition}%`}
            centered={filtersUIConfig.buttonLeftPosition === 50}
            zIndex={1000}
          >
            <FiltersButton
              filtersUIConfig={filtersUIConfig}
              onClick={args.onClick}
              className={args.className}
            />
          </Positioned>
        )}
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            textAlign: 'center',
            color: '#666',
          }}
        >
          <p>Filters are disabled (enabled: false)</p>
        </div>
      </div>
    );
  },
  args: {
    filtersEnabled: false,
    filtersButtonText: 'Filters',
    filtersButtonColor: '#415c77',
    filtersButtonLeftPosition: 50,
    filtersButtonBottomPosition: 20,
    filtersIconSize: 16,
    filtersTextColor: '#FFFFFF',
    filtersShowIcon: true,
  } as any,
};
