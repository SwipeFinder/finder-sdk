import type { Meta, StoryObj } from '@storybook/react-vite';
import React from 'react';
import { Positioned } from './Positioned';

const meta: Meta<typeof Positioned> = {
  title: 'Components/Positioned',
  component: Positioned,
  parameters: {
    layout: 'padded',
  },
  tags: ['autodocs'],
  argTypes: {
    x: {
      control: 'text',
      description: 'X position (left) in pixels or percentage (e.g., 10, "10px", "50%")',
    },
    y: {
      control: 'text',
      description: 'Y position (top) in pixels or percentage (e.g., 10, "10px", "50%")',
    },
    centered: {
      control: 'boolean',
      description: 'Whether to center the content using transform',
    },
    zIndex: {
      control: 'number',
      description: 'Z-index for stacking',
    },
  },
};

export default meta;
type Story = StoryObj<typeof Positioned>;

const renderContainer = (args: any) => (
  <div
    style={{
      position: 'relative',
      width: '400px',
      height: '400px',
      backgroundColor: '#f0f0f0',
      border: '2px solid #ccc',
      borderRadius: '8px',
      margin: '20px auto',
    }}
  >
    <Positioned {...args}>
      <div
        style={{
          padding: '16px',
          backgroundColor: '#007bff',
          color: 'white',
          borderRadius: '8px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
        }}
      >
        Positioned Content
      </div>
    </Positioned>
  </div>
);

export const TopLeft: Story = {
  render: renderContainer,
  args: {
    x: 20,
    y: 20,
    centered: false,
    children: (
      <div
        style={{
          padding: '16px',
          backgroundColor: '#007bff',
          color: 'white',
          borderRadius: '8px',
        }}
      >
        Top Left (20px, 20px)
      </div>
    ),
  },
};

export const TopRight: Story = {
  render: renderContainer,
  args: {
    x: 'calc(100% - 120px)',
    y: 20,
    centered: false,
    children: (
      <div
        style={{
          padding: '16px',
          backgroundColor: '#28a745',
          color: 'white',
          borderRadius: '8px',
        }}
      >
        Top Right
      </div>
    ),
  },
};

export const BottomLeft: Story = {
  render: renderContainer,
  args: {
    x: 20,
    y: 'calc(100% - 60px)',
    centered: false,
    children: (
      <div
        style={{
          padding: '16px',
          backgroundColor: '#dc3545',
          color: 'white',
          borderRadius: '8px',
        }}
      >
        Bottom Left
      </div>
    ),
  },
};

export const BottomRight: Story = {
  render: renderContainer,
  args: {
    x: 'calc(100% - 120px)',
    y: 'calc(100% - 60px)',
    centered: false,
    children: (
      <div
        style={{
          padding: '16px',
          backgroundColor: '#ffc107',
          color: '#000',
          borderRadius: '8px',
        }}
      >
        Bottom Right
      </div>
    ),
  },
};

export const Centered: Story = {
  render: renderContainer,
  args: {
    x: '50%',
    y: '50%',
    centered: true,
    children: (
      <div
        style={{
          padding: '20px',
          backgroundColor: '#6f42c1',
          color: 'white',
          borderRadius: '8px',
          textAlign: 'center',
        }}
      >
        Centered Content
      </div>
    ),
  },
};

export const PercentagePositioning: Story = {
  render: renderContainer,
  args: {
    x: '30%',
    y: '40%',
    centered: false,
    children: (
      <div
        style={{
          padding: '16px',
          backgroundColor: '#17a2b8',
          color: 'white',
          borderRadius: '8px',
        }}
      >
        30% from left, 40% from top
      </div>
    ),
  },
};

export const WithZIndex: Story = {
  render: (args) => (
    <div
      style={{
        position: 'relative',
        width: '400px',
        height: '400px',
        backgroundColor: '#f0f0f0',
        border: '2px solid #ccc',
        borderRadius: '8px',
        margin: '20px auto',
      }}
    >
      <Positioned x={50} y={50} zIndex={1}>
        <div
          style={{
            padding: '16px',
            backgroundColor: 'rgba(220, 53, 69, 0.7)',
            color: 'white',
            borderRadius: '8px',
          }}
        >
          Behind (z-index: 1)
        </div>
      </Positioned>
      <Positioned x={100} y={100} zIndex={10}>
        <div
          style={{
            padding: '16px',
            backgroundColor: 'rgba(0, 123, 255, 0.9)',
            color: 'white',
            borderRadius: '8px',
          }}
        >
          In Front (z-index: 10)
        </div>
      </Positioned>
    </div>
  ),
  args: {},
};

export const MultiplePositioned: Story = {
  render: () => (
    <div
      style={{
        position: 'relative',
        width: '500px',
        height: '500px',
        backgroundColor: '#f0f0f0',
        border: '2px solid #ccc',
        borderRadius: '8px',
        margin: '20px auto',
      }}
    >
      <Positioned x={20} y={20}>
        <div
          style={{
            padding: '12px',
            backgroundColor: '#007bff',
            color: 'white',
            borderRadius: '4px',
            fontSize: '12px',
          }}
        >
          Top Left
        </div>
      </Positioned>
      <Positioned x="calc(100% - 100px)" y={20}>
        <div
          style={{
            padding: '12px',
            backgroundColor: '#28a745',
            color: 'white',
            borderRadius: '4px',
            fontSize: '12px',
          }}
        >
          Top Right
        </div>
      </Positioned>
      <Positioned x={20} y="calc(100% - 50px)">
        <div
          style={{
            padding: '12px',
            backgroundColor: '#dc3545',
            color: 'white',
            borderRadius: '4px',
            fontSize: '12px',
          }}
        >
          Bottom Left
        </div>
      </Positioned>
      <Positioned x="calc(100% - 100px)" y="calc(100% - 50px)">
        <div
          style={{
            padding: '12px',
            backgroundColor: '#ffc107',
            color: '#000',
            borderRadius: '4px',
            fontSize: '12px',
          }}
        >
          Bottom Right
        </div>
      </Positioned>
      <Positioned x="50%" y="50%" centered>
        <div
          style={{
            padding: '20px',
            backgroundColor: '#6f42c1',
            color: 'white',
            borderRadius: '8px',
            textAlign: 'center',
            fontWeight: 'bold',
          }}
        >
          Centered
        </div>
      </Positioned>
    </div>
  ),
  args: {},
};
