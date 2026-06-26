import { Card, ImageCard, VideoCard, AdCard, ArticleCard } from "../types/card";

export const isCardType = (card: any): card is Card => {
  return card.type === 'image' || card.type === 'video' || card.type === 'ad' || card.type === 'article';
};

export const isImageCard = (card: any): card is ImageCard => {
  return  card.type === 'image';
};

export const isVideoCard = (card: any): card is VideoCard => {
  return card.type === 'video';
};

export const isAdCard = (card: any): card is AdCard => {
  return card.type === 'ad';
};

export const isArticleCard = (card: any): card is ArticleCard => {
  return card.type === 'article';
};