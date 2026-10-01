export type AdType = 'internal' | 'external';

export interface Ad {
  id: string;
  name: string;
  assetUrl: string;
  assetType: 'image' | 'video';
  targetUrl: string;
  language: string;
  assetWidth: number;
  assetHeight: number;
}

export interface AdsConfig {
  adsEnabled: boolean;
  adsInterval: number;
  campaignIds: string[];
}

/**
 * Raw shape returned by the /serve endpoint.
 * When `type` is "internal", `ad` contains the asset info.
 * When `type` is "external", `externalSnippet` contains HTML to embed (e.g. Google Ads snippet).
 */
export interface ServeAdResponse {
  campaignId: string;
  type: AdType;
  ad?: Ad;
  externalSnippet?: string;
  /**
   * External only: re-inject the snippet's `<script src>` tags on every ad card instead of
   * loading each one once per page (for self-contained ad tags, e.g. Viralize).
   */
  reloadScriptsPerCard?: boolean;
}

/** Discriminated union representing what serveAd() resolves to for rendering */
export type ServedAd =
  | ({ type: 'internal' } & Ad)
  | { type: 'external'; externalSnippet: string; reloadScriptsPerCard: boolean };
