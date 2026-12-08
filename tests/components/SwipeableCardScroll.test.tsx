import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render } from '@testing-library/react';
import { SwipeableCard } from '../../src/components/SwipeableCard/SwipeableCard';
import type { CardUIConfig } from '../../src/types/FeedUIConfig';
import { imageCard } from '../fixtures';

// Card content is irrelevant here; only the gesture handling on the card root is tested
vi.mock('../../src/components/CardWrapper/CardWrapper', () => ({
  CardWrapper: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));
vi.mock('../../src/components/CardWrapper/ImageWrapper/ImageWrapper', () => ({
  ImageWrapper: () => null,
}));

const on = (label: string) => ({ enabled: true, gesture: true, label });
const off = (label: string) => ({ enabled: false, gesture: false, label });

const renderCard = (vertical: boolean) => {
  const onSwipeLeft = vi.fn();
  const { container } = render(
    <SwipeableCard
      card={imageCard()}
      cardUIConfig={{} as CardUIConfig}
      isActive
      onSwipeLeft={onSwipeLeft}
      swipeOptions={{
        left: on('LEFT'),
        right: on('RIGHT'),
        up: vertical ? on('UP') : off('UP'),
        down: vertical ? on('DOWN') : off('DOWN'),
      }}
    />,
  );
  return { card: container.firstElementChild as HTMLElement, onSwipeLeft };
};

/** Touch-starts on the card, then dispatches cancelable touchmoves on window; returns whether the last was prevented. */
const drag = (card: HTMLElement, points: Array<[number, number]>) => {
  fireEvent.touchStart(card, { touches: [{ clientX: 100, clientY: 100 }] });
  let prevented = false;
  for (const [x, y] of points) {
    const ev = new Event('touchmove', { cancelable: true }) as TouchEvent;
    Object.defineProperty(ev, 'touches', { value: [{ clientX: x, clientY: y }] });
    window.dispatchEvent(ev);
    prevented = ev.defaultPrevented;
  }
  window.dispatchEvent(new Event('touchend'));
  return prevented;
};

describe('SwipeableCard page scrolling', () => {
  it('lets vertical moves scroll the page when up/down swipes are disabled', () => {
    const { card } = renderCard(false);
    expect(card.style.getPropertyValue('--sf-card-touch-action')).toBe('pan-y');
    expect(drag(card, [[101, 110], [102, 140], [103, 200]])).toBe(false);
    expect(card.style.transform || 'none').not.toMatch(/translate\(\s*[^0]/);
  });

  it('still captures horizontal swipes when up/down swipes are disabled', () => {
    const { card } = renderCard(false);
    expect(drag(card, [[90, 101], [60, 102], [30, 103]])).toBe(true);
  });

  it('keeps capturing vertical moves when up/down swipes are enabled', () => {
    const { card } = renderCard(true);
    expect(card.style.getPropertyValue('--sf-card-touch-action')).toBe('none');
    expect(drag(card, [[101, 110], [102, 140], [103, 200]])).toBe(true);
  });
});
