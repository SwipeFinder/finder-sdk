import { describe, expect, it } from 'vitest';
import { getCardTouchAction } from '../../src/components/SwipeableCard/touchAction';

describe('getCardTouchAction', () => {
  it.each([
    [true, true, 'none'],
    [true, false, 'pan-y'],
    [false, true, 'pan-x'],
    [false, false, 'auto'],
  ])('horizontal=%s vertical=%s -> %s', (h, v, expected) => {
    expect(getCardTouchAction(h, v)).toBe(expected);
  });
});
