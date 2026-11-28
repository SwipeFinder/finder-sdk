import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { HistoryButton } from '../../src/components/HistoryButton/HistoryButton';
import type { HistoryUIConfig } from '../../src/types/FeedUIConfig';

const config = (overrides: Partial<HistoryUIConfig> = {}): HistoryUIConfig =>
  ({
    enabled: true,
    buttonSize: 40,
    buttonColor: '#415c77',
    tooltipText: 'Your<br>history',
    tooltipTextSize: 12,
    tooltipTextColor: '#000000',
    tooltipBackgroundColor: '#ffffff',
    tooltipTimeout: 3000,
    buttonBottomPosition: 20,
    ...overrides,
  }) as HistoryUIConfig;

describe('HistoryButton', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('renders nothing when hidden or disabled', () => {
    const { container, rerender } = render(<HistoryButton historyUIConfig={config()} show={false} />);
    expect(container).toBeEmptyDOMElement();
    rerender(<HistoryButton historyUIConfig={config({ enabled: false })} show />);
    expect(container).toBeEmptyDOMElement();
  });

  it('renders a sized button and calls onOpenHistory', () => {
    const onOpenHistory = vi.fn();
    render(<HistoryButton historyUIConfig={config()} show onOpenHistory={onOpenHistory} />);
    const button = screen.getByRole('button', { name: 'Open history' });
    expect(button).toHaveStyle({ width: '40px', height: '40px' });
    fireEvent.click(button);
    expect(onOpenHistory).toHaveBeenCalledTimes(1);
  });

  it('shows the tooltip with line breaks and hides it after the timeout', () => {
    render(<HistoryButton historyUIConfig={config()} show />);
    const tooltip = screen.getByText((_, el) => el?.tagName === 'SPAN' && el.textContent === 'Your\nhistory');
    expect(tooltip).toBeInTheDocument();

    act(() => vi.advanceTimersByTime(3000));
    expect(screen.queryByText(/history/)).not.toBeInTheDocument();
  });
});
