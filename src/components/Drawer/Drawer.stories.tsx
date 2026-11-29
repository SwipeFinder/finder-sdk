import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Drawer } from './Drawer';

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
    closeButtonText: 'Close',
  },
};

export const CustomHeight: Story = {
  render: (args) => <DrawerWrapper {...args} />,
  args: {
    isOpen: false,
    height: '70%',
    showHandle: true,
    showCloseButton: true,
    closeButtonText: 'Close',
  },
};

export const NoHandle: Story = {
  render: (args) => <DrawerWrapper {...args} />,
  args: {
    isOpen: false,
    height: '50%',
    showHandle: false,
    showCloseButton: true,
    closeButtonText: 'Close',
  },
};

export const NoCloseButton: Story = {
  render: (args) => <DrawerWrapper {...args} />,
  args: {
    isOpen: false,
    height: '50%',
    showHandle: true,
    showCloseButton: false,
    closeButtonText: 'Close',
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
    closeButtonText: 'Close',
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
    closeButtonText: 'Close',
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
    closeButtonText: 'Close',
  },
};
