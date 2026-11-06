import React from 'react';
import styles from './UrlButton.module.css';
import { UrlButtonUIConfig } from '../../types/FeedUIConfig';
import { applyOpacity } from '../../utils/tooltipStyle';
import { fontFamilyStyle, fontWeightProps, textTransformStyle } from '../../utils/fonts';

export interface UrlButtonProps {
  config: UrlButtonUIConfig;
  url?: string;
  /** Called instead of opening `url` directly, e.g. to open the card detail view */
  onClick?: () => void;
}

export const UrlButton: React.FC<UrlButtonProps> = ({ config, url, onClick }) => {
  if (!url) {
    return null;
  }

  const {
    text,
    fontSize,
    fontFamily,
    textTransform,
    fontWeight,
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
        ...fontFamilyStyle(fontFamily),
        ...textTransformStyle(textTransform),
      }}
      {...fontWeightProps(fontWeight)}
      onClick={handleClick}
    >
      {text}
    </button>
  );
};
