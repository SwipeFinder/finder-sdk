import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { useTooltipTimeout } from '../../src/hooks/useTooltipTimeout';

describe('useTooltipTimeout', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  type Props = { timeout: number | undefined; resetKey: unknown; active: boolean };
  const render = (initialProps: Props) =>
    renderHook(({ timeout, resetKey, active }: Props) => useTooltipTimeout(timeout, resetKey, active), {
      initialProps,
    });

  it('expires after the timeout', () => {
    const { result } = render({ timeout: 1000, resetKey: 'a', active: true });
    expect(result.current).toBe(false);

    act(() => vi.advanceTimersByTime(999));
    expect(result.current).toBe(false);

    act(() => vi.advanceTimersByTime(1));
    expect(result.current).toBe(true);
  });

  it('never expires without a positive timeout', () => {
    const { result, rerender } = render({ timeout: undefined, resetKey: 'a', active: true });
    act(() => vi.advanceTimersByTime(60_000));
    expect(result.current).toBe(false);

    rerender({ timeout: 0, resetKey: 'a', active: true });
    act(() => vi.advanceTimersByTime(60_000));
    expect(result.current).toBe(false);
  });

  it('does not count down while inactive', () => {
    const { result, rerender } = render({ timeout: 1000, resetKey: 'a', active: false });
    act(() => vi.advanceTimersByTime(5000));
    expect(result.current).toBe(false);

    rerender({ timeout: 1000, resetKey: 'a', active: true });
    act(() => vi.advanceTimersByTime(1000));
    expect(result.current).toBe(true);
  });

  it('restarts when the reset key changes', () => {
    const { result, rerender } = render({ timeout: 1000, resetKey: 'a', active: true });
    act(() => vi.advanceTimersByTime(1000));
    expect(result.current).toBe(true);

    rerender({ timeout: 1000, resetKey: 'b', active: true });
    expect(result.current).toBe(false);

    act(() => vi.advanceTimersByTime(1000));
    expect(result.current).toBe(true);
  });
});
