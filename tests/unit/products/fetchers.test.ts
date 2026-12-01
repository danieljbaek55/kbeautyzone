import { describe, expect, it } from 'vitest';
import { readFileSync, mkdtempSync, existsSync, readFileSync as rf } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fetchShopify, fetchProductPage, downloadImage } from '../../../scripts/products/fetchers';

const fx = (p: string) => readFileSync(join(__dirname, '../../fixtures', p), 'utf8');
const fakeFetch = (routes: Record<string, { status?: number; body: string | Uint8Array; type?: string }>) => {
  const calls: string[] = [];
  const f = (async (input: string | URL) => {
    const url = String(input);
    calls.push(url);
    const r = routes[url];
    if (!r) return new Response('not found', { status: 404 });
    return new Response(r.body, { status: r.status ?? 200, headers: { 'content-type': r.type ?? 'application/json' } });
  }) as typeof fetch;
  return Object.assign(f, { calls });
};

describe('fetchShopify', () => {
  it('reads a bestseller collection and maps to raw products', async () => {
    const f = fakeFetch({ 'https://roundlab.com/collections/best-sellers/products.json?limit=250': { body: fx('shopify/round-lab.json') } });
    const raw = await fetchShopify({ brand: 'round-lab', kind: 'shopify', base: 'https://roundlab.com', collection: 'best-sellers', mode: 'ordered' }, f);
    expect(raw[1]).toMatchObject({ brand: 'round-lab', title: '1025 Dokdo Toner', sourceUrl: 'https://roundlab.com/products/1025-dokdo-toner' });
    expect(raw[1].imageUrl).toMatch(/^https:\/\/.*cdn/);
  });
  it('uses /products.json when there is no collection', async () => {
    const f = fakeFetch({ 'https://us.sulwhasoo.com/products.json?limit=250': { body: fx('shopify/sulwhasoo.json') } });
    await fetchShopify({ brand: 'sulwhasoo', kind: 'shopify', base: 'https://us.sulwhasoo.com', collection: null, mode: 'per-category' }, f);
    expect(f.calls).toEqual(['https://us.sulwhasoo.com/products.json?limit=250']);
  });
  it('throws on a blocked or HTML response so the merge keeps old data', async () => {
    const f = fakeFetch({ 'https://x.com/products.json?limit=250': { status: 403, body: '<html>blocked</html>', type: 'text/html' } });
    await expect(fetchShopify({ brand: 'x', kind: 'shopify', base: 'https://x.com', collection: null, mode: 'ordered' }, f)).rejects.toThrow();
    const g = fakeFetch({ 'https://x.com/products.json?limit=250': { body: '<html>captcha</html>', type: 'text/html' } });
    await expect(fetchShopify({ brand: 'x', kind: 'shopify', base: 'https://x.com', collection: null, mode: 'ordered' }, g)).rejects.toThrow();
  });
});

describe('fetchProductPage', () => {
  it('uses JSON-LD when Open Graph is incomplete', async () => {
    const url = 'https://www.shiseido.com/us/en/ultimune-power-infusing-serum-0730852177116.html';
    const p = await fetchProductPage(url, 'shiseido', fakeFetch({ [url]: { body: fx('pages/jsonld.html'), type: 'text/html' } }));
    expect(p).toMatchObject({ brand: 'shiseido', title: 'Ultimune Power Infusing Serum', productType: 'Serum', handle: 'ultimune-power-infusing-serum-0730852177116', sourceUrl: url });
    expect(p.imageUrl).toBe('https://www.shiseido.com/dw/image/v2/ultimune.jpg?sw=1000');
  });
  it('falls back to Open Graph and strips the " | Brand" suffix', async () => {
    const url = 'https://whoo.example/products/cheongidan-cream';
    const p = await fetchProductPage(url, 'whoo', fakeFetch({ [url]: { body: fx('pages/og.html'), type: 'text/html' } }));
    expect(p.title).toBe('Cheongidan Radiant Regenerating Cream');
    expect(p.imageUrl).toBe('https://cdn.example.com/whoo/cheongidan.png');
  });
  it('prefers Open Graph when it has both a title and an image (full product name, real photo)', async () => {
    const url = 'https://www.shiseido.com/us/en/ultimune-power-infusing-serum-9990000000232.html';
    const p = await fetchProductPage(url, 'shiseido', fakeFetch({ [url]: { body: fx('pages/both.html'), type: 'text/html' } }));
    expect(p.title).toBe('Ultimune Power Infusing Antioxidant Face Serum');
    expect(p.imageUrl).toBe('https://www.shiseido.com/dw/image/v2/BBSK_PRD/images/0768614224464_1.jpg?sw=650&sh=650');
  });
  it('throws when the page has neither', async () => {
    const url = 'https://x.example/p';
    await expect(fetchProductPage(url, 'x', fakeFetch({ [url]: { body: fx('pages/empty.html'), type: 'text/html' } }))).rejects.toThrow(/no product data/i);
  });
});

describe('downloadImage', () => {
  it('asks Shopify CDN for a 1000px version and writes the file once', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'kbz-'));
    const dest = join(dir, 'cosrx', 'snail.png');
    const src = 'https://cdn.shopify.com/s/files/1/snail.png?v=123';
    const f = fakeFetch({ 'https://cdn.shopify.com/s/files/1/snail.png?v=123&width=1000': { body: new Uint8Array([1, 2, 3]), type: 'image/png' } });
    await downloadImage(src, dest, f);
    expect(existsSync(dest)).toBe(true);
    expect([...rf(dest)]).toEqual([1, 2, 3]);
    await downloadImage(src, dest, f);
    expect(f.calls.length).toBe(1);
  });
});
