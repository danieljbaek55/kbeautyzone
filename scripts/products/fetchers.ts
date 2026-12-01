import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { parse } from 'node-html-parser';
import { fromShopify } from './transforms';
import type { RawProduct, ShopifyProduct, Source } from './types';

export const USER_AGENT =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Safari/537.36';
const headers = { 'User-Agent': USER_AGENT, Accept: 'application/json,text/html;q=0.9,*/*;q=0.8' };

export async function fetchShopify(src: Extract<Source, { kind: 'shopify' }>, f: typeof fetch = fetch): Promise<RawProduct[]> {
  const base = src.base.replace(/\/$/, '');
  const url = src.collection ? `${base}/collections/${src.collection}/products.json?limit=250` : `${base}/products.json?limit=250`;
  const res = await f(url, { headers });
  if (!res.ok) throw new Error(`${url} → HTTP ${res.status}`);
  let body: { products?: ShopifyProduct[] };
  try {
    body = JSON.parse(await res.text());
  } catch {
    throw new Error(`${url} → not JSON (blocked or site changed)`);
  }
  if (!Array.isArray(body.products)) throw new Error(`${url} → no products array`);
  return fromShopify(body.products, src.brand, base);
}

type Json = Record<string, unknown>;
function findProduct(node: unknown): Json | undefined {
  if (Array.isArray(node)) return node.map(findProduct).find(Boolean);
  if (node && typeof node === 'object') {
    const o = node as Json;
    const t = o['@type'];
    if (t === 'Product' || (Array.isArray(t) && t.includes('Product'))) return o;
    if (o['@graph']) return findProduct(o['@graph']);
  }
  return undefined;
}
function firstImage(img: unknown): string | null {
  if (!img) return null;
  if (typeof img === 'string') return img;
  if (Array.isArray(img)) return firstImage(img[0]);
  if (typeof img === 'object' && 'url' in (img as Json)) return String((img as Json).url);
  return null;
}

export async function fetchProductPage(url: string, brand: string, f: typeof fetch = fetch): Promise<RawProduct> {
  const res = await f(url, { headers });
  if (!res.ok) throw new Error(`${url} → HTTP ${res.status}`);
  const doc = parse(await res.text());
  let title: string | null = null;
  let imageUrl: string | null = null;
  let productType = '';
  // Open Graph first: brand sites keep the full product name and the real photo there.
  const ogTitle = doc.querySelector('meta[property="og:title"]')?.getAttribute('content');
  const ogImage = doc.querySelector('meta[property="og:image"]')?.getAttribute('content');
  if (ogTitle && ogImage) {
    title = ogTitle.split(/\s+[|–-]\s+/)[0].trim();
    imageUrl = ogImage;
  }
  for (const s of doc.querySelectorAll('script[type="application/ld+json"]')) {
    try {
      const p = findProduct(JSON.parse(s.textContent));
      if (p?.name) {
        productType = typeof p.category === 'string' ? p.category : '';
        if (!title) {
          title = String(p.name);
          imageUrl = firstImage(p.image);
        }
        break;
      }
    } catch { /* ignore malformed blocks */ }
  }
  if (!title || !imageUrl) throw new Error(`${url} → no product data (JSON-LD or Open Graph)`);
  const handle = new URL(url).pathname.split('/').filter(Boolean).pop()!.replace(/\.html?$/, '');
  return { brand, handle, title, productType, imageUrl: new URL(imageUrl, url).href, sourceUrl: url };
}

export async function downloadImage(imageUrl: string, destPath: string, f: typeof fetch = fetch): Promise<void> {
  if (existsSync(destPath)) return;
  const u = new URL(imageUrl);
  if (u.hostname.endsWith('shopify.com') || u.pathname.includes('/cdn/shop/')) u.searchParams.set('width', '1000');
  const res = await f(u.href, { headers: { 'User-Agent': USER_AGENT } });
  if (!res.ok) throw new Error(`${u.href} → HTTP ${res.status}`);
  mkdirSync(dirname(destPath), { recursive: true });
  writeFileSync(destPath, new Uint8Array(await res.arrayBuffer()));
}
