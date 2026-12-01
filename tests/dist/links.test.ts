import { describe, expect, it } from 'vitest';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'node-html-parser';
import { BASE, DIST } from './helpers';

// Works for both builds: `npm run build` (real domain) and `BASE_PATH=/kbeautyzone/ npm run build` (github.io preview).

function allHtml(dir = DIST): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? allHtml(p) : p.endsWith('.html') ? [p] : [];
  });
}

function resolves(path: string): boolean {
  const clean = decodeURI(path.split(/[?#]/)[0]).slice(BASE.length - 1);
  const file = join(DIST, clean);
  return existsSync(file) && (statSync(file).isFile() || existsSync(join(file, 'index.html')));
}

describe(`internal links and assets resolve under base ${BASE}`, () => {
  for (const file of allHtml()) {
    it(file.slice(DIST.length), () => {
      const doc = parse(readFileSync(file, 'utf8'));
      const refs = [
        ...doc.querySelectorAll('[href]').map((e) => e.getAttribute('href')!),
        ...doc.querySelectorAll('[src]').map((e) => e.getAttribute('src')!),
        ...doc.querySelectorAll('[srcset]').flatMap((e) => e.getAttribute('srcset')!.split(',').map((s) => s.trim().split(' ')[0])),
      ].filter((r) => r.startsWith('/'));
      for (const r of refs) {
        expect(r.startsWith(BASE), `${r} should start with ${BASE}`).toBe(true);
        expect(resolves(r), `${r} should exist in dist/`).toBe(true);
      }
    });
  }
});

describe('sitemap, robots and share image', () => {
  it('sitemap lists every page on the real domain', () => {
    const sm = readFileSync(join(DIST, 'sitemap-0.xml'), 'utf8');
    for (const p of ['/', '/stores/', '/stores/fairfax/', '/stores/frederick/', '/products/', '/brands/', '/about/'])
      expect(sm).toContain(`<loc>https://www.kbeautyzone.com${BASE}${p.slice(1)}</loc>`);
  });
  it('robots.txt points at the sitemap', () => {
    expect(readFileSync(join(DIST, 'robots.txt'), 'utf8')).toContain('Sitemap: https://www.kbeautyzone.com/sitemap-index.xml');
  });
  it('og.png exists', () => {
    expect(existsSync(join(DIST, 'og.png'))).toBe(true);
  });
});
