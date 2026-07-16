/**
 * Self-initializing loader for the SwipeFinder floating launcher.
 *
 * Publishers add a small snippet (e.g. via Google Tag Manager):
 *
 *   <script>
 *     window.SwipeFinderConfig = { finderId: '6a3e790b7952ebccef85d3e0' };
 *     (function (d, id) {
 *       if (d.getElementById(id)) return;
 *       var s = d.createElement('script');
 *       s.id = id; s.async = true;
 *       s.src = 'https://sdk.swipefinder.com/sdk.js';
 *       d.head.appendChild(s);
 *     })(document, 'swipefinder-sdk');
 *   </script>
 *
 * This bundle reads window.SwipeFinderConfig and shows the floating button.
 */
import {
  initSwipeFinderLauncher,
  SwipeFinderLauncher,
  SwipeFinderLauncherOptions,
} from './launcher';

const DEFAULT_BACKEND_URL = 'https://finder-creator.vercel.app';

type LoaderConfig = Partial<SwipeFinderLauncherOptions>;

declare global {
  interface Window {
    SwipeFinderConfig?: LoaderConfig;
    SwipeFinderLauncher?: SwipeFinderLauncher;
  }
}

function boot(): void {
  const config = window.SwipeFinderConfig;

  if (!config || !config.finderId) {
    console.error(
      'SwipeFinder: missing configuration. Define window.SwipeFinderConfig = { finderId: "..." } before loading sdk.js.'
    );
    return;
  }

  if (window.SwipeFinderLauncher) {
    console.warn('SwipeFinder: launcher already initialized, skipping.');
    return;
  }

  try {
    window.SwipeFinderLauncher = initSwipeFinderLauncher({
      backendUrl: DEFAULT_BACKEND_URL,
      ...config,
      finderId: config.finderId,
    });
  } catch (error) {
    console.error('SwipeFinder: failed to initialize launcher.', error);
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot, { once: true });
} else {
  boot();
}
