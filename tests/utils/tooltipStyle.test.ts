import { describe, expect, it } from 'vitest';
import { applyOpacity, getTooltipBoxStyle } from '../../src/utils/tooltipStyle';

describe('applyOpacity', () => {
  it('appends alpha to 6-digit hex colors', () => {
    expect(applyOpacity('#ff0000', 100)).toBe('#ff0000ff');
    expect(applyOpacity('#ff0000', 50)).toBe('#ff000080');
    expect(applyOpacity('#ff0000', 0)).toBe('#ff000000');
  });

  it('expands 3-digit hex colors', () => {
    expect(applyOpacity('#abc', 100)).toBe('#aabbccff');
  });

  it('clamps opacity to 0–100', () => {
    expect(applyOpacity('#000000', 150)).toBe('#000000ff');
    expect(applyOpacity('#000000', -10)).toBe('#00000000');
  });

  it('leaves non-hex colors untouched', () => {
    expect(applyOpacity('rgb(0, 0, 0)', 50)).toBe('rgb(0, 0, 0)');
    expect(applyOpacity('red', 50)).toBe('red');
    expect(applyOpacity('#12345', 50)).toBe('#12345');
  });
});

describe('getTooltipBoxStyle', () => {
  it('uses a solid background by default', () => {
    const { style, arrowColor, borderColor } = getTooltipBoxStyle('#000000');
    expect(style).toEqual({ background: '#000000ff' });
    expect(arrowColor).toBe('#000000ff');
    expect(borderColor).toBeUndefined();
  });

  it('builds gradient, border, radius, padding and typography', () => {
    const { style, arrowColor, borderColor } = getTooltipBoxStyle('#000000', {
      backgroundColorTransition: '#ffffff',
      borderColor: '#ff0000',
      borderRadius: 8,
      paddingX: 12,
      paddingY: 4,
      opacity: 50,
      fontFamily: 'Arial',
      textTransform: 'uppercase',
      fontWeight: 'bold',
    });

    expect(style).toMatchObject({
      background: 'linear-gradient(135deg, #00000080, #ffffff80)',
      border: '1px solid #ff000080',
      borderRadius: 8,
      paddingLeft: 12,
      paddingRight: 12,
      paddingTop: 4,
      paddingBottom: 4,
      fontFamily: 'Arial, Helvetica, sans-serif',
      textTransform: 'uppercase',
      fontWeight: 'bold',
    });
    expect(arrowColor).toBe('#ffffff80');
    expect(borderColor).toBe('#ff000080');
  });

  it('ignores unsupported font weights', () => {
    const { style } = getTooltipBoxStyle('#000', { fontWeight: '900' });
    expect(style).not.toHaveProperty('fontWeight');
  });
});
