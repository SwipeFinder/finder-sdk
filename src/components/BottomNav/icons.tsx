import React from 'react';

export interface NavIconProps {
  active?: boolean;
}

const stroke = (active?: boolean) => (active ? 2.3 : 1.9);

export const FeedIcon: React.FC<NavIconProps> = ({ active }) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect
      x="6.5"
      y="3.5"
      width="11"
      height="15"
      rx="2.4"
      stroke="currentColor"
      strokeWidth={stroke(active)}
      fill={active ? 'currentColor' : 'none'}
    />
    <path
      d="M4 7.5a2 2 0 0 1 1.2-1.83M20 7.5a2 2 0 0 0-1.2-1.83"
      stroke="currentColor"
      strokeWidth={stroke(active)}
      strokeLinecap="round"
    />
  </svg>
);

export const MapIcon: React.FC<NavIconProps> = ({ active }) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M9 3.5 4.5 5.2A1 1 0 0 0 4 6.1v13.1a1 1 0 0 0 1.35.93L9 18.5l6 2 4.65-1.72A1 1 0 0 0 20 17.9V4.8a1 1 0 0 0-1.35-.93L15 5.5 9 3.5Z"
      stroke="currentColor"
      strokeWidth={stroke(active)}
      strokeLinejoin="round"
    />
    <path d="M9 3.5v15M15 5.5v15" stroke="currentColor" strokeWidth={stroke(active)} strokeLinejoin="round" />
  </svg>
);

export const SearchIcon: React.FC<NavIconProps> = ({ active }) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth={stroke(active)} />
    <path d="m16 16 4.5 4.5" stroke="currentColor" strokeWidth={stroke(active)} strokeLinecap="round" />
  </svg>
);

export const SavedIcon: React.FC<NavIconProps> = ({ active }) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill={active ? 'currentColor' : 'none'} aria-hidden="true">
    <path
      d="M7 4h10a1 1 0 0 1 1 1v14.2a.8.8 0 0 1-1.23.68L12 17.2l-5.77 2.68A.8.8 0 0 1 5 19.2V5a1 1 0 0 1 1-1Z"
      stroke="currentColor"
      strokeWidth={stroke(active)}
      strokeLinejoin="round"
    />
  </svg>
);
