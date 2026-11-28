import { describe, expect, it } from 'vitest';
import {
  FONT_FAMILY_VAR,
  TEXT_TRANSFORM_VAR,
  collectFontFamilies,
  fontFamilyStyle,
  fontWeightProps,
  loadFont,
  resolveFontStack,
  textTransformStyle,
} from '../../src/utils/fonts';
import type { FinderUIConfig } from '../../src/types/FeedUIConfig';

describe('fonts', () => {
  describe('resolveFontStack', () => {
    it('resolves known fonts to their stack', () => {
      expect(resolveFontStack('Georgia')).toBe('Georgia, "Times New Roman", Times, serif');
      expect(resolveFontStack('  Inter  ')).toBe('Inter, Arial, sans-serif');
    });

    it('quotes and sanitizes unknown fonts', () => {
      expect(resolveFontStack('My Font')).toBe('"My Font", sans-serif');
      expect(resolveFontStack('Evil"; } body { color: red')).toBe('"Evil  body  color: red", sans-serif');
    });

    it('returns undefined for empty values', () => {
      expect(resolveFontStack(undefined)).toBeUndefined();
      expect(resolveFontStack(null)).toBeUndefined();
      expect(resolveFontStack('   ')).toBeUndefined();
      expect(resolveFontStack('";')).toBeUndefined();
    });
  });

  it('fontFamilyStyle sets both the CSS variable and font-family', () => {
    expect(fontFamilyStyle('Arial')).toEqual({
      [FONT_FAMILY_VAR]: 'Arial, Helvetica, sans-serif',
      fontFamily: 'Arial, Helvetica, sans-serif',
    });
    expect(fontFamilyStyle(undefined)).toEqual({});
  });

  it('textTransformStyle accepts only valid transforms', () => {
    expect(textTransformStyle('uppercase')).toEqual({ textTransform: 'uppercase', [TEXT_TRANSFORM_VAR]: 'uppercase' });
    expect(textTransformStyle('none')).toEqual({ textTransform: 'none', [TEXT_TRANSFORM_VAR]: 'none' });
    expect(textTransformStyle('shout')).toEqual({});
    expect(textTransformStyle(null)).toEqual({});
  });

  it('fontWeightProps accepts only normal and bold', () => {
    expect(fontWeightProps('bold')).toEqual({ 'data-sf-weight': 'bold' });
    expect(fontWeightProps('normal')).toEqual({ 'data-sf-weight': 'normal' });
    expect(fontWeightProps('900')).toEqual({});
    expect(fontWeightProps(undefined)).toEqual({});
  });

  describe('loadFont', () => {
    const fontLinks = () => document.head.querySelectorAll('link[rel="stylesheet"][data-swipefinder-font]');

    it('injects a Google Fonts stylesheet once per family', () => {
      loadFont('Montserrat');
      loadFont('Montserrat');
      const links = fontLinks();
      expect(links).toHaveLength(1);
      expect((links[0] as HTMLLinkElement).href).toContain('fonts.googleapis.com/css2?family=Montserrat');
      expect(document.head.querySelector('link[rel="preconnect"][href^="https://fonts.gstatic.com"]')).not.toBeNull();
    });

    it('does nothing for web-safe or unknown fonts', () => {
      loadFont('Arial');
      loadFont('Totally Custom');
      loadFont('');
      expect(fontLinks()).toHaveLength(0);
    });
  });

  it('collectFontFamilies returns unique non-empty families', () => {
    const config = {
      fontFamily: 'Inter',
      card: { title: { fontFamily: 'Roboto' }, description: { fontFamily: 'Inter' } },
      navigation: { fontFamily: '  ' },
      summary: { fontFamily: 'Georgia' },
    } as unknown as FinderUIConfig;

    expect(collectFontFamilies(config)).toEqual(['Inter', 'Roboto', 'Georgia']);
    expect(collectFontFamilies(null)).toEqual([]);
  });
});
