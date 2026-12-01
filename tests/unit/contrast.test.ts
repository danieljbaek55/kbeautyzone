import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const css = (f: string) => readFileSync(join(__dirname, '../../src', f), 'utf8');
const token = (name: string) => css('styles/tokens.css').match(new RegExp(`--${name}:\\s*(#[0-9a-f]{6})`, 'i'))![1];
const lum = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};

describe('small gold text is readable (WCAG AA 4.5:1)', () => {
  it('--gold-text on ivory and on paper', () => {
    expect(ratio(token('gold-text'), token('ivory'))).toBeGreaterThanOrEqual(4.5);
    expect(ratio(token('gold-text'), token('paper'))).toBeGreaterThanOrEqual(4.5);
  });
  it('labels, product brand names and filter labels use it', () => {
    expect(css('styles/global.css')).toMatch(/\.label\s*{[^}]*color:\s*var\(--gold-text\)/);
    expect(css('components/ProductCard.astro')).toMatch(/\.bb\s*{[^}]*color:\s*var\(--gold-text\)/);
    expect(css('pages/products.astro')).toMatch(/label\s*{[^}]*color:\s*var\(--gold-text\)/);
  });
});
