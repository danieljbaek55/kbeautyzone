// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { readFileSync } from 'node:fs';

// Keep pages that are hidden from search (an empty Edit page, the 404) out of the sitemap.
const products = JSON.parse(readFileSync(new URL('./src/data/products.json', import.meta.url), 'utf8'));
const hasFeatured = products.some((/** @type {{ featured?: boolean }} */ p) => p.featured);
/** @param {string} page */
const keep = (page) => !/\/404\/?$/.test(page) && (hasFeatured || !/\/edit\/$/.test(page));

export default defineConfig({
  site: 'https://www.kbeautyzone.com',
  // '/' on the real domain; '/kbeautyzone/' while previewing on github.io
  base: process.env.BASE_PATH ?? '/',
  trailingSlash: 'always',
  integrations: [sitemap({ filter: keep })],
});
