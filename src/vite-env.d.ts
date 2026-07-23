/// <reference types="google.maps" />

interface ImportMetaEnv {
  /** Google Maps JavaScript API key, injected at build time by Vite. */
  readonly VITE_GOOGLE_MAPS_API_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
