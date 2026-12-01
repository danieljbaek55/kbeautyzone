import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

/**
 * The site uses six text styles, defined once in src/styles/tokens.css:
 * display · title · heading (serif) and body · small · label (sans).
 * Components must use those tokens instead of one-off sizes and spacings.
 * The wordmark (logo) is the one exception.
 */
const SRC = join(__dirname, '../../src');
const EXEMPT = new Set(['components/Wordmark.astro', 'styles/tokens.css']);

function files(dir = SRC): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? files(p) : /\.(astro|css)$/.test(f) ? [p] : [];
  });
}

describe('type scale', () => {
  it('defines exactly six sizes', () => {
    const tokens = readFileSync(join(SRC, 'styles/tokens.css'), 'utf8');
    expect(tokens.match(/--fs-[a-z]+:/g)).toEqual(['--fs-display:', '--fs-title:', '--fs-heading:', '--fs-body:', '--fs-small:', '--fs-label:']);
  });
  for (const f of files()) {
    const rel = relative(SRC, f);
    if (EXEMPT.has(rel)) continue;
    it(`${rel} uses only the type tokens`, () => {
      const css = readFileSync(f, 'utf8');
      for (const [, v] of css.matchAll(/font-size:\s*([^;}]+)/g)) expect(v.trim(), `font-size in ${rel}`).toMatch(/^(var\(--fs-[a-z]+\)|inherit)$/);
      for (const [, v] of css.matchAll(/letter-spacing:\s*([^;}]+)/g)) expect(v.trim(), `letter-spacing in ${rel}`).toMatch(/^(var\(--ls-[a-z]+\)|0|normal)$/);
      expect(css, `italics in ${rel}`).not.toMatch(/font-style:\s*italic/);
    });
  }
});
