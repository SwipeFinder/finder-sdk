import { defineConfig } from 'vitest/config';

export default defineConfig({
  define: {
    // Build-time constant injected by vite.config.js; empty means "use runtime/default URL".
    __SWIPEFINDER_CAMPAIGN_MONITOR_URL__: JSON.stringify(''),
  },
  test: {
    environment: 'jsdom',
    include: ['tests/**/*.test.{ts,tsx}'],
    setupFiles: ['tests/setup.ts'],
    restoreMocks: true,
    unstubGlobals: true,
    css: { modules: { classNameStrategy: 'non-scoped' } },
  },
});
