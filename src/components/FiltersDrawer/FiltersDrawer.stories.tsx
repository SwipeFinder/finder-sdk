import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { FiltersDrawer } from './FiltersDrawer';
import { Category } from '../../lib/types';
import { fn } from '@storybook/test';

const meta: Meta<typeof FiltersDrawer> = {
  title: 'Components/FiltersDrawer',
  component: FiltersDrawer,
  parameters: {
    layout: 'padded',
  },
  tags: ['autodocs'],
  argTypes: {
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
  },
};

export default meta;
type Story = StoryObj<typeof FiltersDrawer>;

// Sample categories
const sampleCategories: Category[] = [
  { _id: '1', name: 'Electronics' },
  { _id: '2', name: 'Clothing' },
  { _id: '3', name: 'Home & Garden' },
  { _id: '4', name: 'Sports' },
  { _id: '5', name: 'Books' },
  { _id: '6', name: 'Toys' },
];

// Wrapper component for interactive stories
const FiltersDrawerWrapper = (args: any) => {
  const [isOpen, setIsOpen] = useState(args.isOpen ?? false);
  const [selectedCategories, setSelectedCategories] = useState<string[]>(
    args.selectedCategories || []
  );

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
        {...args}
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        selectedCategories={selectedCategories}
        onFilterChange={handleFilterChange}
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
    categoriesTitle: 'Categories',
    categories: sampleCategories,
    selectedCategories: [],
    closeButtonText: 'Close',
    onClose: fn(),
    onFilterChange: fn(),
  },
};

export const WithSelectedCategories: Story = {
  render: (args) => <FiltersDrawerWrapper {...args} />,
  args: {
    isOpen: false,
    categoriesTitle: 'Categories',
    categories: sampleCategories,
    selectedCategories: ['1', '3'],
    closeButtonText: 'Close',
    onClose: fn(),
    onFilterChange: fn(),
  },
};

export const NoCategories: Story = {
  render: (args) => <FiltersDrawerWrapper {...args} />,
  args: {
    isOpen: false,
    categoriesTitle: 'Categories',
    categories: [],
    selectedCategories: [],
    closeButtonText: 'Close',
    onClose: fn(),
    onFilterChange: fn(),
  },
};

export const ManyCategories: Story = {
  render: (args) => <FiltersDrawerWrapper {...args} />,
  args: {
    isOpen: false,
    categoriesTitle: 'Categories',
    categories: [
      ...sampleCategories,
      { _id: '7', name: 'Automotive' },
      { _id: '8', name: 'Health & Beauty' },
      { _id: '9', name: 'Food & Beverages' },
      { _id: '10', name: 'Pet Supplies' },
      { _id: '11', name: 'Office Supplies' },
      { _id: '12', name: 'Music & Movies' },
    ],
    selectedCategories: [],
    closeButtonText: 'Close',
    onClose: fn(),
    onFilterChange: fn(),
  },
};

export const CustomTitle: Story = {
  render: (args) => <FiltersDrawerWrapper {...args} />,
  args: {
    isOpen: false,
    categoriesTitle: 'Select Your Preferences',
    categories: sampleCategories,
    selectedCategories: [],
    closeButtonText: 'Done',
    onClose: fn(),
    onFilterChange: fn(),
  },
};

export const AllSelected: Story = {
  render: (args) => <FiltersDrawerWrapper {...args} />,
  args: {
    isOpen: false,
    categoriesTitle: 'Categories',
    categories: sampleCategories,
    selectedCategories: ['1', '2', '3', '4', '5', '6'],
    closeButtonText: 'Close',
    onClose: fn(),
    onFilterChange: fn(),
  },
};
