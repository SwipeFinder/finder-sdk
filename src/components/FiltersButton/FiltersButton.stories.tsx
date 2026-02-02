import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { FiltersButton } from './FiltersButton';
import { Category } from '../../lib/types';

const meta: Meta<typeof FiltersButton> = {
  title: 'Components/FiltersButton',
  component: FiltersButton,
  parameters: {
    layout: 'padded',
  },
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof FiltersButton>;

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
const FiltersButtonWrapper = (args: any) => {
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
      <FiltersButton
        {...args}
        selectedCategories={selectedCategories}
        onFilterChange={handleFilterChange}
      />
      <div
        style={{
          position: 'absolute',
          top: '20px',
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
  render: (args) => <FiltersButtonWrapper {...args} />,
  args: {
    enabled: true,
    buttonSide: 'left',
    buttonText: 'Filters',
    categoriesTitle: 'Categories',
    buttonColor: '#007bff',
    buttonPosition: 100,
    closeButtonText: 'Close',
    categories: sampleCategories,
  },
};

export const LeftPosition: Story = {
  render: (args) => <FiltersButtonWrapper {...args} />,
  args: {
    enabled: true,
    buttonSide: 'left',
    buttonText: 'Filters',
    categoriesTitle: 'Categories',
    buttonColor: '#007bff',
    buttonPosition: 100,
    closeButtonText: 'Close',
    categories: sampleCategories,
  },
};

export const MiddlePosition: Story = {
  render: (args) => <FiltersButtonWrapper {...args} />,
  args: {
    enabled: true,
    buttonSide: 'middle',
    buttonText: 'Filters',
    categoriesTitle: 'Categories',
    buttonColor: '#007bff',
    buttonPosition: 100,
    closeButtonText: 'Close',
    categories: sampleCategories,
  },
};

export const RightPosition: Story = {
  render: (args) => <FiltersButtonWrapper {...args} />,
  args: {
    enabled: true,
    buttonSide: 'right',
    buttonText: 'Filters',
    categoriesTitle: 'Categories',
    buttonColor: '#007bff',
    buttonPosition: 100,
    closeButtonText: 'Close',
    categories: sampleCategories,
  },
};

export const CustomColor: Story = {
  render: (args) => <FiltersButtonWrapper {...args} />,
  args: {
    enabled: true,
    buttonSide: 'left',
    buttonText: 'Filters',
    categoriesTitle: 'Categories',
    buttonColor: '#ff6b6b',
    buttonPosition: 100,
    closeButtonText: 'Close',
    categories: sampleCategories,
  },
};

export const CustomPosition: Story = {
  render: (args) => <FiltersButtonWrapper {...args} />,
  args: {
    enabled: true,
    buttonSide: 'left',
    buttonText: 'Filters',
    categoriesTitle: 'Categories',
    buttonColor: '#007bff',
    buttonPosition: 50,
    closeButtonText: 'Close',
    categories: sampleCategories,
  },
};

export const WithSelectedCategories: Story = {
  render: (args) => <FiltersButtonWrapper {...args} />,
  args: {
    enabled: true,
    buttonSide: 'left',
    buttonText: 'Filters',
    categoriesTitle: 'Categories',
    buttonColor: '#007bff',
    buttonPosition: 100,
    closeButtonText: 'Close',
    categories: sampleCategories,
    selectedCategories: ['1', '3'],
  },
};

export const NoCategories: Story = {
  render: (args) => <FiltersButtonWrapper {...args} />,
  args: {
    enabled: true,
    buttonSide: 'left',
    buttonText: 'Filters',
    categoriesTitle: 'Categories',
    buttonColor: '#007bff',
    buttonPosition: 100,
    closeButtonText: 'Close',
    categories: [],
  },
};

export const ManyCategories: Story = {
  render: (args) => <FiltersButtonWrapper {...args} />,
  args: {
    enabled: true,
    buttonSide: 'left',
    buttonText: 'Filters',
    categoriesTitle: 'Categories',
    buttonColor: '#007bff',
    buttonPosition: 100,
    closeButtonText: 'Close',
    categories: [
      ...sampleCategories,
      { _id: '7', name: 'Automotive' },
      { _id: '8', name: 'Health & Beauty' },
      { _id: '9', name: 'Food & Beverages' },
      { _id: '10', name: 'Pet Supplies' },
      { _id: '11', name: 'Office Supplies' },
      { _id: '12', name: 'Music & Movies' },
    ],
  },
};

export const CustomText: Story = {
  render: (args) => <FiltersButtonWrapper {...args} />,
  args: {
    enabled: true,
    buttonSide: 'left',
    buttonText: 'Filter Options',
    categoriesTitle: 'Select Categories',
    buttonColor: '#007bff',
    buttonPosition: 100,
    closeButtonText: 'Close',
    categories: sampleCategories,
  },
};

export const Disabled: Story = {
  render: (args) => (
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
      <FiltersButton {...args} />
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
  ),
  args: {
    enabled: false,
    buttonSide: 'left',
    buttonText: 'Filters',
    categoriesTitle: 'Categories',
    buttonColor: '#007bff',
    buttonPosition: 100,
    closeButtonText: 'Close',
    categories: sampleCategories,
  },
};
