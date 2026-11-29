/// <reference types="google.maps" />

interface ImportMetaEnv {
  /** Google Maps JavaScript API key, injected at build time by Vite. */
  readonly VITE_GOOGLE_MAPS_API_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

// hls.js ships typings for its full UMD build only; the light UMD build exposes the same API.
declare module 'hls.js/dist/hls.light.js' {
  export * from 'hls.js';
  export { default } from 'hls.js';
}
