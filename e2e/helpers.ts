/**
 * Helper selectors for E2E tests
 * Update these selectors according to the actual application structure
 */

/**
 * REQUIRED creative parameter for proper application loading
 */
export const CREATIVE_ID = '690d9e69d22e1286787ef49a';

export const SELECTORS = {
  // Main application container
  appContainer: '[data-app-container], #app, .app',

  // Cards
  card: '[data-testid="card"], .card, .swipe-card',
  cardImage: '[data-testid="card-image"], .card-image img',
  cardVideo: '[data-testid="card-video"], .card-video video',

  // Navigation buttons
  buttons: {
    yes: '[data-action="yes"], .btn-yes, button[aria-label*="yes" i]',
    no: '[data-action="no"], .btn-no, button[aria-label*="no" i]',
    maybe: '[data-action="maybe"], .btn-maybe, button[aria-label*="maybe" i]',
    seen: '[data-action="seen"], .btn-seen, button[aria-label*="seen" i]',
    next: '[data-action="next"], .btn-next, button[aria-label*="next" i]',
    prev: '[data-action="prev"], .btn-prev, button[aria-label*="prev" i]',
  },

  // Filters and history
  filters: '[data-testid="filters"], .filters-button',
  history: '[data-testid="history"], .history-button',

  // Drawer/Modal
  drawer: '[data-testid="drawer"], .drawer',
  drawerClose: '[data-testid="drawer-close"], .drawer-close',

  // Tooltip
  tooltip: '[data-testid="tooltip"], .tooltip',
};

/**
 * Helper functions for tests
 */
export const helpers = {
  /**
   * Navigates to the application with required creative parameter
   */
  gotoApp: async (page: any, path = '/') => {
    const url = path.includes('?')
      ? `${path}&creative=${CREATIVE_ID}`
      : `${path}?creative=${CREATIVE_ID}`;
    await page.goto(url);
  },

  /**
   * Waits for the application to load
   */
  waitForAppLoad: async (page: any) => {
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1000); // Additional delay for animations
  },

  /**
   * Checks if element is visible with timeout
   */
  isVisible: async (page: any, selector: string, timeout = 5000) => {
    try {
      await page.waitForSelector(selector, { state: 'visible', timeout });
      return true;
    } catch {
      return false;
    }
  },
};

