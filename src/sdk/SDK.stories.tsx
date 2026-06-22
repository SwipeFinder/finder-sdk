import type { Meta, StoryObj } from '@storybook/react';
import React, { useEffect, useRef } from 'react';
import { initSwipeFinder } from './index';

interface SDKStoryArgs {
  backendUrl: string;
  finderId: string;
  width: number;
  height: number;
  categories: string;
  collectEvents: boolean;
  disableAds: boolean;
}

const meta: Meta<SDKStoryArgs> = {
  title: 'SDK/initSwipeFinder',
  parameters: {
    layout: 'padded',
  },
  tags: ['autodocs'],
  argTypes: {
    backendUrl: {
      control: 'text',
      description: 'Backend URL for API calls',
      defaultValue: 'https://finder-creator.vercel.app',
    },
    finderId: {
      control: 'text',
      description: 'Finder ID to load',
      defaultValue: '698efae51574415767b9eaaf',
    },
    width: {
      control: { type: 'number', min: 100, max: 1000, step: 10 },
      description: 'Width of the container in pixels',
      defaultValue: 300,
    },
    height: {
      control: { type: 'number', min: 100, max: 2000, step: 10 },
      description: 'Height of the container in pixels',
      defaultValue: 600,
    },
    categories: {
      control: 'text',
      description: 'Comma-separated category IDs to preset',
      defaultValue: '',
    },
    collectEvents: {
      control: 'boolean',
      description: 'If true, consent is granted by default and events are sent immediately',
      defaultValue: true,
    },
    disableAds: {
      control: 'boolean',
      description: 'If true, ad slots are never injected into the feed and the /serve endpoint is never called',
      defaultValue: false,
    },
  },
  args: {
    backendUrl: 'https://finder-creator.vercel.app',
    finderId: '698efae51574415767b9eaaf',
    width: 300,
    height: 600,
    categories: '',
    collectEvents: true,
    disableAds: false,
  },
};

export default meta;
type Story = StoryObj<SDKStoryArgs>;

/**
 * Story demonstrating the SDK bundle usage with real API
 * This story uses the initSwipeFinder function from the SDK bundle
 * to initialize the SwipeFinder component with data from the API
 */
export const WithRealAPI: Story = {
  render: (args) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const cleanupRef = useRef<(() => void) | null>(null);

    useEffect(() => {
      if (!containerRef.current || !args.backendUrl || !args.finderId) return;

      // Cleanup previous instance if exists
      if (cleanupRef.current) {
        cleanupRef.current();
        cleanupRef.current = null;
      }

      // Parse comma-separated category IDs
      const parsedCategories = args.categories
        ? args.categories.split(',').map(id => id.trim()).filter(Boolean)
        : undefined;

      // Initialize SDK with provided args
      const cleanup = initSwipeFinder({
        backendUrl: args.backendUrl,
        finderId: args.finderId,
        element: containerRef.current,
        ...(parsedCategories && parsedCategories.length > 0 ? { categories: parsedCategories } : {}),
        collectEvents: args.collectEvents,
        disableAds: args.disableAds,
      });

      cleanupRef.current = cleanup;

      // Cleanup on unmount
      return () => {
        if (cleanupRef.current) {
          cleanupRef.current();
          cleanupRef.current = null;
        }
      };
    }, [args.backendUrl, args.finderId, args.categories, args.collectEvents, args.disableAds]);

    return (
      <div style={{ 
        width: `${args.width}px`, 
        height: `${args.height}px`, 
        border: '1px solid #ccc', 
        borderRadius: '8px', 
        overflow: 'hidden', 
        position: 'relative',
        margin: '0 auto'
      }}>
        <div ref={containerRef} style={{ width: '100%', height: '100%' }} />
      </div>
    );
  },
};
