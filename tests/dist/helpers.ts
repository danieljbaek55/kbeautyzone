import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { parse, type HTMLElement } from 'node-html-parser';

export const DIST = join(__dirname, '../../dist');

export function loadPage(route: string): HTMLElement {
  const file = join(DIST, route.replace(/^\//, ''), route.endsWith('.html') ? '' : 'index.html');
  if (!existsSync(file)) throw new Error(`No built page for ${route} at ${file} — run npm run build first`);
  return parse(readFileSync(file, 'utf8'));
}

export const text = (el: HTMLElement | null) => (el?.textContent ?? '').replace(/\s+/g, ' ').trim();

/** The base path the build was made with ("/" or "/kbeautyzone/"), read from the built home page. */
export const BASE = (() => {
  const href = loadPage('/').querySelector('link[rel="icon"]')!.getAttribute('href')!;
  return href.replace(/favicon\.svg$/, '');
})();
