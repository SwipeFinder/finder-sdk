import React from 'react';
import styles from './UrlButton.module.css';
import { UrlButtonUIConfig } from '../../types/FeedUIConfig';

export interface UrlButtonProps {
  config: UrlButtonUIConfig;
  url?: string;
  /** Called instead of opening `url` directly, e.g. to open the card detail view */
  onClick?: () => void;
}

function applyOpacity(color: string, opacity: number): string {
  const alpha = Math.min(1, Math.max(0, opacity / 100));
  // Append alpha to hex colors (#RGB, #RRGGBB) as #RRGGBBAA
  if (/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(color)) {
    const hex = color.length === 4
      ? `#${color[1]}${color[1]}${color[2]}${color[2]}${color[3]}${color[3]}`
      : color;
    const alphaHex = Math.round(alpha * 255).toString(16).padStart(2, '0');
    return `${hex}${alphaHex}`;
  }
  return color;
}

export const UrlButton: React.FC<UrlButtonProps> = ({ config, url, onClick }) => {
  if (!url) {
    return null;
  }

  const {
    text,
    fontSize,
    textColor,
    backgroundColor,
    backgroundColorTransition,
    borderColor,
    borderRadius,
    paddingX,
    paddingY,
    opacity,
  } = config;

  const bgColor = applyOpacity(backgroundColor, opacity);
  const bgColorTransition = backgroundColorTransition
    ? applyOpacity(backgroundColorTransition, opacity)
    : undefined;

  const background = bgColorTransition
    ? `linear-gradient(135deg, ${bgColor}, ${bgColorTransition})`
    : bgColor;

  const handleClick = () => {
    if (onClick) {
      onClick();
      return;
    }
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <button
      className={styles.urlButton}
      style={{
        fontSize,
        color: textColor,
        background,
        borderColor: applyOpacity(borderColor, opacity),
        borderRadius,
        paddingLeft: paddingX,
        paddingRight: paddingX,
        paddingTop: paddingY,
        paddingBottom: paddingY,
      }}
      onClick={handleClick}
    >
      {text}
    </button>
  );
};
