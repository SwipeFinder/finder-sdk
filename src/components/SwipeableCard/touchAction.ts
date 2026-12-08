/**
 * The CSS `touch-action` for a swipeable card, given which gesture axes are enabled.
 *
 * The browser only scrolls the page natively along the axes listed here; touches on
 * the other axes are left to the card's JS gesture. So when vertical swipes are off,
 * a vertical finger move scrolls the publisher page instead of being swallowed by
 * the card (and vice versa for horizontal).
 */
export function getCardTouchAction(horizontalEnabled: boolean, verticalEnabled: boolean): string {
  if (horizontalEnabled && verticalEnabled) return 'none';
  if (horizontalEnabled) return 'pan-y';
  if (verticalEnabled) return 'pan-x';
  return 'auto';
}
