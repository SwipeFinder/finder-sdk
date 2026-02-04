import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { FiltersButton } from './FiltersButton';
import { Positioned } from '../Positioned/Positioned';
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
  // Convert buttonSide to left position percentage for backward compatibility
  const buttonLeftPosition = args.buttonLeftPosition !== undefined
    ? args.buttonLeftPosition
    : (args.buttonSide === 'middle' ? 50 : args.buttonSide === 'right' ? 100 : 0);
  const buttonBottomPosition = args.buttonBottomPosition ?? 10;

  const handleFilterChange = (categories: string[]) => {
    setSelectedCategories(categories);
    console.log('Selected categories:', categories);
    if (args.onFilterChange) {
      args.onFilterChange(categories);
    }
  };

  // Extract only FiltersButton props (exclude positioning props)
  const { buttonSide: _, buttonPosition: __, buttonLeftPosition: ___, buttonBottomPosition: ____, ...filtersButtonProps } = args;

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
      {args.enabled && (
        <Positioned
          x={`${buttonLeftPosition}%`}
          y={`${100 - buttonBottomPosition}%`}
          centered={buttonLeftPosition === 50}
          zIndex={1000}
        >
          <FiltersButton
            {...filtersButtonProps}
            selectedCategories={selectedCategories}
            onFilterChange={handleFilterChange}
          />
        </Positioned>
      )}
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
    buttonLeftPosition: 0,
    buttonBottomPosition: 10,
    buttonText: 'Filters',
    showIcon: true,
    iconSize: 16,
    categoriesTitle: 'Categories',
    buttonColor: '#007bff',
    closeButtonText: 'Close',
    categories: sampleCategories,
  } as any,
};

export const WithoutIcon: Story = {
  render: (args) => <FiltersButtonWrapper {...args} />,
  args: {
    enabled: true,
    buttonLeftPosition: 0,
    buttonBottomPosition: 10,
    buttonText: 'Filters',
    showIcon: false,
    categoriesTitle: 'Categories',
    buttonColor: '#007bff',
    closeButtonText: 'Close',
    categories: sampleCategories,
  } as any,
};

export const CustomIconSize: Story = {
  render: (args) => <FiltersButtonWrapper {...args} />,
  args: {
    enabled: true,
    buttonLeftPosition: 0,
    buttonBottomPosition: 10,
    buttonText: 'Filters',
    showIcon: true,
    iconSize: 20,
    categoriesTitle: 'Categories',
    buttonColor: '#007bff',
    closeButtonText: 'Close',
    categories: sampleCategories,
  } as any,
};

export const IconOnly: Story = {
  render: (args) => <FiltersButtonWrapper {...args} />,
  args: {
    enabled: true,
    buttonLeftPosition: 0,
    buttonBottomPosition: 10,
    buttonText: '',
    showIcon: true,
    iconSize: 20,
    categoriesTitle: 'Categories',
    buttonColor: '#007bff',
    closeButtonText: 'Close',
    categories: sampleCategories,
  } as any,
};

export const LeftPosition: Story = {
  render: (args) => <FiltersButtonWrapper {...args} />,
  args: {
    enabled: true,
    buttonLeftPosition: 0,
    buttonBottomPosition: 10,
    buttonText: 'Filters',
    categoriesTitle: 'Categories',
    buttonColor: '#007bff',
    closeButtonText: 'Close',
    categories: sampleCategories,
  } as any,
};

export const MiddlePosition: Story = {
  render: (args) => <FiltersButtonWrapper {...args} />,
  args: {
    enabled: true,
    buttonLeftPosition: 50,
    buttonBottomPosition: 10,
    buttonText: 'Filters',
    categoriesTitle: 'Categories',
    buttonColor: '#007bff',
    closeButtonText: 'Close',
    categories: sampleCategories,
  } as any,
};

export const RightPosition: Story = {
  render: (args) => <FiltersButtonWrapper {...args} />,
  args: {
    enabled: true,
    buttonLeftPosition: 100,
    buttonBottomPosition: 10,
    buttonText: 'Filters',
    categoriesTitle: 'Categories',
    buttonColor: '#007bff',
    closeButtonText: 'Close',
    categories: sampleCategories,
  } as any,
};

export const CustomColor: Story = {
  render: (args) => <FiltersButtonWrapper {...args} />,
  args: {
    enabled: true,
    buttonLeftPosition: 0,
    buttonBottomPosition: 10,
    buttonText: 'Filters',
    categoriesTitle: 'Categories',
    buttonColor: '#ff6b6b',
    closeButtonText: 'Close',
    categories: sampleCategories,
  } as any,
};

export const CustomPosition: Story = {
  render: (args) => <FiltersButtonWrapper {...args} />,
  args: {
    enabled: true,
    buttonLeftPosition: 30,
    buttonBottomPosition: 20,
    buttonText: 'Filters',
    categoriesTitle: 'Categories',
    buttonColor: '#007bff',
    closeButtonText: 'Close',
    categories: sampleCategories,
  } as any,
};

export const WithSelectedCategories: Story = {
  render: (args) => <FiltersButtonWrapper {...args} />,
  args: {
    enabled: true,
    buttonLeftPosition: 0,
    buttonBottomPosition: 10,
    buttonText: 'Filters',
    categoriesTitle: 'Categories',
    buttonColor: '#007bff',
    closeButtonText: 'Close',
    categories: sampleCategories,
    selectedCategories: ['1', '3'],
  } as any,
};

export const NoCategories: Story = {
  render: (args) => <FiltersButtonWrapper {...args} />,
  args: {
    enabled: true,
    buttonLeftPosition: 0,
    buttonBottomPosition: 10,
    buttonText: 'Filters',
    categoriesTitle: 'Categories',
    buttonColor: '#007bff',
    closeButtonText: 'Close',
    categories: [],
  } as any,
};

export const ManyCategories: Story = {
  render: (args) => <FiltersButtonWrapper {...args} />,
  args: {
    enabled: true,
    buttonLeftPosition: 0,
    buttonBottomPosition: 10,
    buttonText: 'Filters',
    categoriesTitle: 'Categories',
    buttonColor: '#007bff',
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
  } as any,
};

export const CustomText: Story = {
  render: (args) => <FiltersButtonWrapper {...args} />,
  args: {
    enabled: true,
    buttonLeftPosition: 0,
    buttonBottomPosition: 10,
    buttonText: 'Filter Options',
    categoriesTitle: 'Select Categories',
    buttonColor: '#007bff',
    closeButtonText: 'Close',
    categories: sampleCategories,
  } as any,
};

export const Disabled: Story = {
  render: (args: any) => {
    const buttonLeftPosition = args.buttonLeftPosition !== undefined
      ? args.buttonLeftPosition
      : (args.buttonSide === 'middle' ? 50 : args.buttonSide === 'right' ? 100 : 0);
    const buttonBottomPosition = args.buttonBottomPosition ?? 10;
    const { buttonSide: _, buttonPosition: __, buttonLeftPosition: ___, buttonBottomPosition: ____, ...filtersButtonProps } = args;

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
        {args.enabled && (
          <Positioned
            x={`${buttonLeftPosition}%`}
            y={`${100 - buttonBottomPosition}%`}
            centered={buttonLeftPosition === 50}
            zIndex={1000}
          >
            <FiltersButton {...filtersButtonProps} />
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
    enabled: false,
    buttonLeftPosition: 0,
    buttonBottomPosition: 10,
    buttonText: 'Filters',
    categoriesTitle: 'Categories',
    buttonColor: '#007bff',
    closeButtonText: 'Close',
    categories: sampleCategories,
  } as any,
};
