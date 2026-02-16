import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { FiltersDrawer, FiltersDrawerProps } from './FiltersDrawer';
import { Category } from '../../types/category';
import { FiltersUIConfig } from '../../types/FeedUIConfig';
import { fn } from '@storybook/test';

const meta: Meta<typeof FiltersDrawer> = {
  title: 'Components/FiltersDrawer',
  component: FiltersDrawer,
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
    isOpen: {
      control: 'boolean',
      description: 'Whether the drawer is open',
    },
    onClose: {
      action: 'close',
      description: 'Callback when drawer should be closed',
    },
    onFilterChange: {
      action: 'filterChange',
      description: 'Callback when filter selection changes',
    },
    // Filters UI Config controls
    filtersDrawerCategoriesTitle: {
      name: 'Filters: Drawer Categories Title',
      control: 'text',
      defaultValue: 'Categories',
      table: {
        category: 'Filters Config',
      },
    },
    filtersDrawerCloseButtonText: {
      name: 'Filters: Drawer Close Button Text',
      control: 'text',
      defaultValue: 'Close',
      table: {
        category: 'Filters Config',
      },
    },
  } as any,
};

export default meta;
type Story = StoryObj<typeof FiltersDrawer>;

// Extended args type to include custom control properties
type ExtendedFiltersDrawerArgs = FiltersDrawerProps & {
  filtersDrawerCategoriesTitle?: string;
  filtersDrawerCloseButtonText?: string;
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
const FiltersDrawerWrapper = (args: ExtendedFiltersDrawerArgs) => {
  const [isOpen, setIsOpen] = useState(args.isOpen ?? false);
  const [selectedCategories, setSelectedCategories] = useState<string[]>(
    args.selectedCategories || []
  );

  // Build filtersUIConfig from individual args or use provided config
  const filtersUIConfig: FiltersUIConfig = args.filtersUIConfig || {
    enabled: defaultFiltersUIConfig.enabled,
    buttonText: defaultFiltersUIConfig.buttonText,
    buttonColor: defaultFiltersUIConfig.buttonColor,
    buttonLeftPosition: defaultFiltersUIConfig.buttonLeftPosition,
    buttonBottomPosition: defaultFiltersUIConfig.buttonBottomPosition,
    iconSize: defaultFiltersUIConfig.iconSize,
    textColor: defaultFiltersUIConfig.textColor,
    showIcon: defaultFiltersUIConfig.showIcon,
    drawerCloseButtonText: args.filtersDrawerCloseButtonText ?? defaultFiltersUIConfig.drawerCloseButtonText,
    drawerCategoriesTitle: args.filtersDrawerCategoriesTitle ?? defaultFiltersUIConfig.drawerCategoriesTitle,
  };

  const handleFilterChange = (categories: string[]) => {
    setSelectedCategories(categories);
    console.log('Selected categories:', categories);
    if (args.onFilterChange) {
      args.onFilterChange(categories);
    }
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
      <button
        onClick={() => setIsOpen(true)}
        style={{
          position: 'absolute',
          top: '20px',
          left: '50%',
          transform: 'translateX(-50%)',
          padding: '12px 24px',
          backgroundColor: '#007bff',
          color: 'white',
          border: 'none',
          borderRadius: '8px',
          cursor: 'pointer',
          fontSize: '16px',
          zIndex: 1,
        }}
      >
        Open Filters Drawer
      </button>
      <FiltersDrawer
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        filtersUIConfig={filtersUIConfig}
        categories={args.categories}
        selectedCategories={selectedCategories}
        onFilterChange={handleFilterChange}
        scoped={args.scoped}
        className={args.className}
      />
      <div
        style={{
          position: 'absolute',
          top: '80px',
          left: '20px',
          right: '20px',
          padding: '16px',
          backgroundColor: 'white',
          borderRadius: '8px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        }}
      >
        <h4 style={{ margin: '0 0 8px 0' }}>Selected Categories:</h4>
        <p style={{ margin: 0, color: '#666', fontSize: '14px' }}>
          {selectedCategories.length === 0
            ? 'All categories selected'
            : selectedCategories.join(', ')}
        </p>
      </div>
    </div>
  );
};

export const Default: Story = {
  render: (args) => <FiltersDrawerWrapper {...args} />,
  args: {
    isOpen: false,
    filtersDrawerCategoriesTitle: 'Categories',
    filtersDrawerCloseButtonText: 'Close',
    categories: sampleCategories,
    selectedCategories: [],
    onClose: fn(),
    onFilterChange: fn(),
  } as any,
};

export const WithSelectedCategories: Story = {
  render: (args) => <FiltersDrawerWrapper {...args} />,
  args: {
    isOpen: false,
    filtersDrawerCategoriesTitle: 'Categories',
    filtersDrawerCloseButtonText: 'Close',
    categories: sampleCategories,
    selectedCategories: ['1', '3'],
    onClose: fn(),
    onFilterChange: fn(),
  } as any,
};

export const NoCategories: Story = {
  render: (args) => <FiltersDrawerWrapper {...args} />,
  args: {
    isOpen: false,
    filtersDrawerCategoriesTitle: 'Categories',
    filtersDrawerCloseButtonText: 'Close',
    categories: [],
    selectedCategories: [],
    onClose: fn(),
    onFilterChange: fn(),
  } as any,
};

export const ManyCategories: Story = {
  render: (args) => <FiltersDrawerWrapper {...args} />,
  args: {
    isOpen: false,
    filtersDrawerCategoriesTitle: 'Categories',
    filtersDrawerCloseButtonText: 'Close',
    categories: [
      ...sampleCategories,
      { id: '7', name: 'Automotive' },
      { id: '8', name: 'Health & Beauty' },
      { id: '9', name: 'Food & Beverages' },
      { id: '10', name: 'Pet Supplies' },
      { id: '11', name: 'Office Supplies' },
      { id: '12', name: 'Music & Movies' },
    ],
    selectedCategories: [],
    onClose: fn(),
    onFilterChange: fn(),
  } as any,
};

export const CustomTitle: Story = {
  render: (args) => <FiltersDrawerWrapper {...args} />,
  args: {
    isOpen: false,
    filtersDrawerCategoriesTitle: 'Select Your Preferences',
    filtersDrawerCloseButtonText: 'Done',
    categories: sampleCategories,
    selectedCategories: [],
    onClose: fn(),
    onFilterChange: fn(),
  } as any,
};

export const AllSelected: Story = {
  render: (args) => <FiltersDrawerWrapper {...args} />,
  args: {
    isOpen: false,
    filtersDrawerCategoriesTitle: 'Categories',
    filtersDrawerCloseButtonText: 'Close',
    categories: sampleCategories,
    selectedCategories: ['1', '2', '3', '4', '5', '6'],
    onClose: fn(),
    onFilterChange: fn(),
  } as any,
};
