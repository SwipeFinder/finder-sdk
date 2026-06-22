export type CardBase = {
  id: string;
  type: 'image' | 'video';
  title: string;
  description?: string;
  url?: string;
  price?: number;
  currency?: string;
  position?: number;
  categoryIds?: string[];
};

export type AdCard = {
  id: string;
  type: 'ad';
  campaignId: string;
};


export type VideoCard = CardBase & {
  type: 'video';
  videoThumbnail?: string;
  summaryImage?: string;
  videoUrl: string;
};

export type ImageCard = CardBase & {
  type: 'image';
  imageUrl: string;
};

export type Card = VideoCard | ImageCard | AdCard;