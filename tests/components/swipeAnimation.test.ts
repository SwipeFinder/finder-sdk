import { beforeEach, describe, expect, it, vi } from 'vitest';
import { clamp, easeInOutCubic, easeOutCubic, tween } from '../../src/components/SwipeableCard/swipeAnimation';

describe('easing functions', () => {
  it.each([
    ['easeOutCubic', easeOutCubic],
    ['easeInOutCubic', easeInOutCubic],
  ])('%s starts at 0, ends at 1 and is monotonic', (_name, easing) => {
    expect(easing(0)).toBe(0);
    expect(easing(1)).toBe(1);
    let prev = 0;
    for (let t = 0.1; t <= 1; t += 0.1) {
      const value = easing(t);
      expect(value).toBeGreaterThanOrEqual(prev);
      prev = value;
    }
  });

  it('easeInOutCubic is symmetric around the midpoint', () => {
    expect(easeInOutCubic(0.5)).toBeCloseTo(0.5);
    expect(easeInOutCubic(0.25) + easeInOutCubic(0.75)).toBeCloseTo(1);
  });

  it('clamp bounds values', () => {
    expect(clamp(5, 0, 10)).toBe(5);
    expect(clamp(-5, 0, 10)).toBe(0);
    expect(clamp(15, 0, 10)).toBe(10);
  });
});

describe('tween', () => {
  let frames: Array<(now: number) => void>;

  beforeEach(() => {
    frames = [];
    vi.spyOn(performance, 'now').mockReturnValue(0);
    vi.stubGlobal('requestAnimationFrame', (cb: (now: number) => void) => frames.push(cb));
    vi.stubGlobal('cancelAnimationFrame', vi.fn());
  });

  const runFrame = (now: number) => frames.shift()!(now);

  it('interpolates from → to over the duration and completes', () => {
    const onUpdate = vi.fn();
    const onComplete = vi.fn();
    tween({ from: 0, to: 100, duration: 100, easing: (t) => t, onUpdate, onComplete });

    runFrame(50);
    expect(onUpdate).toHaveBeenLastCalledWith(50);
    expect(onComplete).not.toHaveBeenCalled();

    runFrame(150);
    expect(onUpdate).toHaveBeenLastCalledWith(100);
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(frames).toHaveLength(0);
  });

  it('jumps to the end for a zero duration', () => {
    const onUpdate = vi.fn();
    tween({ from: 10, to: 20, duration: 0, onUpdate });
    runFrame(0);
    expect(onUpdate).toHaveBeenCalledWith(20);
  });

  it('stops updating after cancel', () => {
    const onUpdate = vi.fn();
    const onComplete = vi.fn();
    const cancel = tween({ from: 0, to: 1, duration: 100, onUpdate, onComplete });

    cancel();
    expect(cancelAnimationFrame).toHaveBeenCalled();
    runFrame(200);
    expect(onUpdate).not.toHaveBeenCalled();
    expect(onComplete).not.toHaveBeenCalled();
  });
});
