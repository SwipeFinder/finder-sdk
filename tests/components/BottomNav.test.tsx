import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { BottomNav } from '../../src/components/BottomNav/BottomNav';
import { DEFAULT_VIEW, VIEWS, getViewMeta } from '../../src/components/views/viewRegistry';

describe('BottomNav', () => {
  it('renders every view with the active one pressed', () => {
    render(<BottomNav active="search" onSelect={() => {}} />);
    const buttons = screen.getAllByRole('button');
    expect(buttons.map((b) => b.getAttribute('aria-label'))).toEqual(['Feed', 'Map', 'Search', 'Saved']);
    expect(screen.getByRole('button', { name: 'Search' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Feed' })).toHaveAttribute('aria-pressed', 'false');
  });

  it('hides the map tab when disabled', () => {
    render(<BottomNav active="feed" onSelect={() => {}} showMapTab={false} />);
    expect(screen.queryByRole('button', { name: 'Map' })).not.toBeInTheDocument();
  });

  it('calls onSelect with the view key', () => {
    const onSelect = vi.fn();
    render(<BottomNav active="feed" onSelect={onSelect} />);
    fireEvent.click(screen.getByRole('button', { name: 'Saved' }));
    expect(onSelect).toHaveBeenCalledWith('saved');
  });

  it('shows the saved badge, capped at 99+', () => {
    const { rerender } = render(<BottomNav active="feed" onSelect={() => {}} savedCount={0} />);
    expect(screen.queryByText('0')).not.toBeInTheDocument();

    rerender(<BottomNav active="feed" onSelect={() => {}} savedCount={7} />);
    expect(screen.getByText('7')).toBeInTheDocument();

    rerender(<BottomNav active="feed" onSelect={() => {}} savedCount={150} />);
    expect(screen.getByText('99+')).toBeInTheDocument();
  });
});

describe('viewRegistry', () => {
  it('defaults to the feed view, listed first', () => {
    expect(DEFAULT_VIEW).toBe('feed');
    expect(VIEWS[0].key).toBe('feed');
  });

  it('getViewMeta finds views and falls back to the first one', () => {
    expect(getViewMeta('map').label).toBe('Map');
    expect(getViewMeta('unknown' as any)).toBe(VIEWS[0]);
  });
});
