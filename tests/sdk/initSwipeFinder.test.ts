import { describe, expect, it, vi } from 'vitest';
import { act } from '@testing-library/react';

const renderedProps = vi.hoisted(() => [] as any[]);

vi.mock('../../src/containers/MainBootstrap/MainBootstrap', () => ({
  MainBootstrap: (props: any) => {
    renderedProps.push(props);
    return null;
  },
}));

import { DEFAULT_MONITOR_URL, DataService, MonitorService, initSwipeFinder } from '../../src/sdk';

describe('initSwipeFinder', () => {
  it('throws for an invalid element', () => {
    expect(() =>
      initSwipeFinder({ backendUrl: 'https://api.example.com', finderId: 'f-1', element: null as any }),
    ).toThrow('Invalid element provided');
  });

  it('renders MainBootstrap with services and config, and unmounts on cleanup', () => {
    const element = document.createElement('div');
    document.body.appendChild(element);

    let cleanup!: () => void;
    act(() => {
      cleanup = initSwipeFinder({
        backendUrl: 'https://api.example.com',
        finderId: 'f-1',
        element,
        previewToken: 'tkn',
      });
    });

    const props = renderedProps[renderedProps.length - 1];
    expect(props).toMatchObject({ backendUrl: 'https://api.example.com', finderId: 'f-1' });
    expect(props.monitorService).toBeInstanceOf(MonitorService);
    expect(props.dataService).toBeInstanceOf(DataService);
    expect(props).not.toHaveProperty('element');
    expect(props).not.toHaveProperty('previewToken');

    expect(() => act(() => cleanup())).not.toThrow();
  });

  it('exports the default monitor URL', () => {
    expect(DEFAULT_MONITOR_URL).toMatch(/^https:\/\//);
  });
});
