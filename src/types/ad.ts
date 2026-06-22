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

export interface ServeAdResponse {
  campaignId: string;
  ad: Ad;
}
