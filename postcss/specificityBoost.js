/**
 * PostCSS plugin: raise the specificity of every selector in the widget's CSS modules
 * by a constant amount, so publisher stylesheets can't override the widget.
 *
 * Why: the widget renders inside arbitrary publisher pages. Rules like
 * `.c-article-content__container h1:not(.x)` (specificity 0,2,1) easily beat a
 * component's single-class module rule (0,1,0) and leak fonts, sizes and margins in.
 *
 * How: `:not(#\#)` matches every element (no element has the id "#") but adds one ID
 * to the specificity. We insert it BOOST_COUNT times into the first compound selector
 * of each rule, e.g. `.a .b::before` -> `.a:not(#\#):not(#\#) .b::before`.
 * Every widget rule gets the same boost, so the cascade *between* widget rules is
 * unchanged (the zero-specificity `:where()` reset stays below components); only the
 * comparison with publisher rules changes. Matching is unaffected.
 *
 * Only `*.module.css` files are boosted (global.css is a Storybook-only page reset).
 */

const BOOST_COUNT = 2;
const BOOST = ':not(#\\#)'.repeat(BOOST_COUNT);
const MODULE_FILE = /\.module\.css(\?|$)/;

/**
 * Returns the index where the boost is inserted: the end of the first compound
 * selector (first top-level whitespace or combinator), or right before a top-level
 * pseudo-element (`::x`) in it, since pseudo-classes may not follow a pseudo-element.
 */
function insertionIndex(selector) {
  let depth = 0;
  let quote = null;
  for (let i = 0; i < selector.length; i++) {
    const ch = selector[i];
    if (quote) {
      if (ch === '\\') i++;
      else if (ch === quote) quote = null;
      continue;
    }
    if (ch === '\\') {
      i++;
      continue;
    }
    if (ch === '"' || ch === "'") quote = ch;
    else if (ch === '(' || ch === '[') depth++;
    else if (ch === ')' || ch === ']') depth--;
    else if (depth === 0) {
      if (/[\s>+~]/.test(ch)) return i;
      if (ch === ':' && selector[i + 1] === ':') return i;
    }
  }
  return selector.length;
}

export function boostSelector(selector) {
  const trimmed = selector.trim();
  const at = insertionIndex(trimmed);
  return trimmed.slice(0, at) + BOOST + trimmed.slice(at);
}

export default function specificityBoost() {
  const done = new WeakSet();
  return {
    postcssPlugin: 'finder-specificity-boost',
    OnceExit(root) {
      const file = root.source?.input?.file ?? '';
      if (!MODULE_FILE.test(file)) return;
      root.walkRules((rule) => {
        if (done.has(rule)) return;
        // Keyframe stops (`from`, `50%`) are not selectors
        if (rule.parent?.type === 'atrule' && /keyframes$/i.test(rule.parent.name)) return;
        rule.selectors = rule.selectors.map(boostSelector);
        done.add(rule);
      });
    },
  };
}
specificityBoost.postcss = true;
