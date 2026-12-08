import postcss from 'postcss';
import { describe, expect, it } from 'vitest';
// @ts-expect-error -- plain JS build plugin without type declarations
import specificityBoost, { boostSelector } from '../../postcss/specificityBoost.js';

const B = ':not(#\\#):not(#\\#)';

describe('specificityBoost', () => {
  it.each([
    ['.title', `.title${B}`],
    ['.a .b', `.a${B} .b`],
    ['.a > *', `.a${B} > *`],
    ['.a+.b', `.a${B}+.b`],
    ['.input::placeholder', `.input${B}::placeholder`],
    ['.a:hover:not(:disabled)', `.a:hover:not(:disabled)${B}`],
    [':where(.root) *::before', `:where(.root)${B} *::before`],
    [':where(.root) :where(button, input)', `:where(.root)${B} :where(button, input)`],
    ["[data-x='a b']", `[data-x='a b']${B}`],
    ['.gm-style .gm-style-iw-tc::after', `.gm-style${B} .gm-style-iw-tc::after`],
  ])('boosts %s', (input, expected) => {
    expect(boostSelector(input)).toBe(expected);
  });

  const run = (css: string, from: string) =>
    postcss([specificityBoost()]).process(css, { from }).then((r) => r.css);

  it('boosts every selector of a rule in a CSS module and leaves keyframes alone', async () => {
    const out = await run(
      '.a, .b:hover { color: red } @keyframes k { from { opacity: 0 } 50% { opacity: 1 } }',
      '/x/Comp.module.css',
    );
    expect(out).toContain(`.a${B}, .b:hover${B} { color: red }`);
    expect(out).toContain('from { opacity: 0 }');
    expect(out).toContain('50% { opacity: 1 }');
  });

  it('ignores non-module stylesheets', async () => {
    expect(await run('* { margin: 0 }', '/x/global.css')).toBe('* { margin: 0 }');
  });
});
