import type { CSSProperties } from 'react';
import type { FinderUIConfig, FontWeight, TextTransform } from '../types/FeedUIConfig';

/**
 * CSS custom property holding the active font stack. The widget reset in
 * MainBootstrap.module.css reads it on every element, so setting it on any
 * element changes the font of that element and its whole subtree.
 */
export const FONT_FAMILY_VAR = '--sf-font-family';

interface FontDefinition {
  /** Full CSS `font-family` stack */
  stack: string;
  /** Google Fonts `family` query value (fonts not installed on devices) */
  google?: string;
}

/**
 * Fonts selectable in Finder Creator. Keys are the values stored in the
 * Finder configuration — keep in sync with lib/fonts/finder-fonts.ts in Finder Creator.
 */
export const FINDER_FONTS: Record<string, FontDefinition> = {
  // Web-safe fonts
  'Arial': { stack: 'Arial, Helvetica, sans-serif' },
  'Helvetica': { stack: '"Helvetica Neue", Helvetica, Arial, sans-serif' },
  'Georgia': { stack: 'Georgia, "Times New Roman", Times, serif' },
  'Times New Roman': { stack: '"Times New Roman", Times, serif' },
  'Verdana': { stack: 'Verdana, Geneva, sans-serif' },
  'Tahoma': { stack: 'Tahoma, Verdana, sans-serif' },
  'Trebuchet MS': { stack: '"Trebuchet MS", Helvetica, sans-serif' },
  'Courier New': { stack: '"Courier New", Courier, monospace' },
  'system-ui': { stack: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' },
  // Google Fonts
  'Roboto Slab': { stack: '"Roboto Slab", Georgia, serif', google: 'Roboto+Slab:wght@100..900' },
  'Roboto': { stack: 'Roboto, Arial, sans-serif', google: 'Roboto:ital,wght@0,100..900;1,100..900' },
  'Inter': { stack: 'Inter, Arial, sans-serif', google: 'Inter:ital,wght@0,100..900;1,100..900' },
  'Open Sans': { stack: '"Open Sans", Arial, sans-serif', google: 'Open+Sans:ital,wght@0,300..800;1,300..800' },
  'Montserrat': { stack: 'Montserrat, Arial, sans-serif', google: 'Montserrat:ital,wght@0,100..900;1,100..900' },
  'Nunito': { stack: 'Nunito, Arial, sans-serif', google: 'Nunito:ital,wght@0,200..1000;1,200..1000' },
  'Merriweather': { stack: 'Merriweather, Georgia, serif', google: 'Merriweather:ital,wght@0,300..900;1,300..900' },
  'Playfair Display': { stack: '"Playfair Display", Georgia, serif', google: 'Playfair+Display:ital,wght@0,400..900;1,400..900' },
};

/**
 * Resolves a configured font name to a CSS font stack. Unknown names are used
 * as-is (quoted, sanitized) so fonts installed on the device still work.
 */
export function resolveFontStack(family?: string | null): string | undefined {
  const name = family?.trim();
  if (!name) return undefined;
  const known = FINDER_FONTS[name];
  if (known) return known.stack;
  const safe = name.replace(/["'\\;{}<>]/g, '');
  return safe ? `"${safe}", sans-serif` : undefined;
}

/** Inline style that applies the given font to an element and its subtree (empty when not set). */
export function fontFamilyStyle(family?: string | null): CSSProperties {
  const stack = resolveFontStack(family);
  // `font-family` is set directly as well: host page resets (e.g. Tailwind's `button { font-family: inherit }`)
  // beat the zero-specificity widget reset, so the variable alone does not reach buttons.
  return stack ? ({ [FONT_FAMILY_VAR]: stack, fontFamily: stack } as CSSProperties) : {};
}

/**
 * CSS custom property holding the active text transform. Labels that are uppercase by
 * default (e.g. swipe buttons) read it, so a configured transform also overrides them.
 */
export const TEXT_TRANSFORM_VAR = '--sf-text-transform';

const TEXT_TRANSFORMS: ReadonlySet<string> = new Set<TextTransform>(['none', 'uppercase', 'lowercase', 'capitalize']);

/** Inline style that applies the given text transform to an element and its subtree (empty when not set). */
export function textTransformStyle(transform?: string | null): CSSProperties {
  if (!transform || !TEXT_TRANSFORMS.has(transform)) return {};
  return { textTransform: transform, [TEXT_TRANSFORM_VAR]: transform } as CSSProperties;
}

const FONT_WEIGHTS: ReadonlySet<string> = new Set<FontWeight>(['normal', 'bold']);

/**
 * Data attribute that applies the given font weight to an element and its whole subtree
 * (the rules live in MainBootstrap.module.css; the closest marked ancestor wins).
 * Empty when not set, so elements keep their own weight.
 */
export function fontWeightProps(weight?: string | null): { 'data-sf-weight'?: FontWeight } {
  return weight && FONT_WEIGHTS.has(weight) ? { 'data-sf-weight': weight as FontWeight } : {};
}

const loadedFonts = new Set<string>();
let preconnected = false;

function preconnectGoogleFonts(): void {
  if (preconnected) return;
  preconnected = true;
  [
    { href: 'https://fonts.googleapis.com' },
    { href: 'https://fonts.gstatic.com', crossOrigin: 'anonymous' },
  ].forEach(({ href, crossOrigin }) => {
    const link = document.createElement('link');
    link.rel = 'preconnect';
    link.href = href;
    if (crossOrigin) link.crossOrigin = crossOrigin;
    document.head.appendChild(link);
  });
}

/** Loads the web font (Google Fonts) for the given family once per page; no-op for web-safe fonts. */
export function loadFont(family?: string | null): void {
  if (typeof document === 'undefined') return;
  const name = family?.trim();
  if (!name || loadedFonts.has(name)) return;
  const google = FINDER_FONTS[name]?.google;
  if (!google) return;
  loadedFonts.add(name);

  preconnectGoogleFonts();
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = `https://fonts.googleapis.com/css2?family=${google}&display=swap`;
  link.setAttribute('data-swipefinder-font', name);
  document.head.appendChild(link);
}

/** Every font family referenced by the Finder configuration (global + per-element overrides). */
export function collectFontFamilies(config?: FinderUIConfig | null): string[] {
  if (!config) return [];
  const families = [
    config.fontFamily,
    config.card?.title?.fontFamily,
    config.card?.description?.fontFamily,
    config.navigation?.fontFamily,
    config.navigationDemoTooltip?.fontFamily,
    config.history?.tooltipFontFamily,
    config.summary?.fontFamily,
    config.cardsCounter?.fontFamily,
    config.urlButton?.fontFamily,
  ];
  return Array.from(new Set(families.filter((f): f is string => !!f && !!f.trim())));
}
