import type { CSSProperties } from 'react';
import { fontFamilyStyle, textTransformStyle } from './fonts';

export interface TooltipBoxStyle {
  /** Background color for gradient transition (optional) */
  backgroundColorTransition?: string;
  /** Border color (empty - no border) */
  borderColor?: string;
  /** Border radius in pixels */
  borderRadius?: number;
  /** Horizontal padding (left/right) in pixels */
  paddingX?: number;
  /** Vertical padding (top/bottom) in pixels */
  paddingY?: number;
  /** Background opacity (0–100) — does not affect text */
  opacity?: number;
  /** Font family of the tooltip text (empty - inherited) */
  fontFamily?: string;
  /** Text transform of the tooltip text (empty - inherited) */
  textTransform?: string;
  /** Font weight of the tooltip text (empty - inherited) */
  fontWeight?: string;
}

export function applyOpacity(color: string, opacity: number): string {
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

/** Resolves the tooltip box styling shared by the vertical and horizontal tooltips. */
export function getTooltipBoxStyle(backgroundColor: string, box: TooltipBoxStyle = {}) {
  const opacity = box.opacity ?? 100;
  const bgColor = applyOpacity(backgroundColor, opacity);
  const bgColorTransition = box.backgroundColorTransition
    ? applyOpacity(box.backgroundColorTransition, opacity)
    : undefined;
  const borderColor = box.borderColor ? applyOpacity(box.borderColor, opacity) : undefined;

  const style: CSSProperties = {
    background: bgColorTransition ? `linear-gradient(135deg, ${bgColor}, ${bgColorTransition})` : bgColor,
    ...(borderColor && { border: `1px solid ${borderColor}` }),
    ...(box.borderRadius !== undefined && { borderRadius: box.borderRadius }),
    ...(box.paddingX !== undefined && { paddingLeft: box.paddingX, paddingRight: box.paddingX }),
    ...(box.paddingY !== undefined && { paddingTop: box.paddingY, paddingBottom: box.paddingY }),
    ...fontFamilyStyle(box.fontFamily),
    ...textTransformStyle(box.textTransform),
    ...(box.fontWeight === 'bold' || box.fontWeight === 'normal' ? { fontWeight: box.fontWeight } : {}),
  };

  return { style, arrowColor: bgColorTransition ?? bgColor, borderColor };
}
