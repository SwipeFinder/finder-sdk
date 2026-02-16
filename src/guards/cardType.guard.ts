import { Card, ImageCard, VideoCard } from "../types/card";

export const isCardType = (card: any): card is Card => {
  return card.type === 'image' || card.type === 'video';
};

export const isImageCard = (card: any): card is ImageCard => {
  return  card.type === 'image';
};

export const isVideoCard = (card: any): card is VideoCard => {
  return card.type === 'video';
};