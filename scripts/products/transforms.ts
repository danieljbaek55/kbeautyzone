import type { Category } from '../../src/lib/catalog';
import type { Candidate, RawProduct, ShopifyProduct } from './types';

/* ---- Tunables: edit these lists to change what the sync keeps. ---- */

/** Product types that are never single retail products. */
export const DROP_TYPES = /^(bundle|set|sample|skincare set|lip care set|custom bundle|freegift_hidden|hidden|beauty tools|gift)$/i;

/** Title words that mean a set, sample, gift or merch. */
export const DROP_TITLE = /\b(set|sets|bundle|kit|duo|trio|sample|samples|gift|pouch|keychain|mirror|comb|lamp|trunk|jewel box|hair clip|tote|routine)\b|\[deal\]|\bmini\b|\brefill\b/i;

const PRODUCT_NOUN = /\b(cleanser|cleansing|toner|cream|serum|lotion|mask|sunscreen|balm|oil|pad|essence|ampoule|emulsion|foam|mist)\b/i;

/** Ordered: the first rule that matches the title wins. */
export const CATEGORY_RULES: [Category, RegExp][] = [
  ['eye-lip', /\b(eye|eyes|lip|lips)\b/i],
  ['sunscreen', /\b(spf\d*|sunscreen|sun|uv|dayscreen|suncream)\b/i],
  ['mask', /\bmask|\bsheet\b|\bpatch(es)?\b|\bpack\b/i],
  ['cleanser', /\b(cleanser|cleansing|cleanse|foam|wash|micellar)\b/i],
  ['makeup', /\b(cushion|foundation|tint|tinted|blush|cheek|pact|powder|primer|concealer|fixer|lipstick|bb|cc)\b/i],
  ['serum', /\b(serum|essence|ampoule|concentrate|booster)\b/i],
  ['toner', /\b(toner|water|mist|softener|pad|pads|skin)\b/i],
  ['moisturizer', /\b(cream|lotion|emulsion|moisturi[sz]er|balm|gel|milk)\b/i],
];

/* ---- Functions ---- */

export function isSellableSingle(p: RawProduct): boolean {
  if (!p.imageUrl) return false;
  if (DROP_TYPES.test(p.productType.trim())) return false;
  if (DROP_TITLE.test(p.title)) return false;
  // "Cleanser + Toner" is a combo; "Rice + Probiotics" is one product.
  const parts = p.title.split(/\s\+\s/);
  if (parts.length > 1 && parts.filter((s) => PRODUCT_NOUN.test(s)).length > 1) return false;
  return true;
}

const PROMO = /(\p{Extended_Pictographic}|^\s*(top\s*\d+|best\s*seller.*|new|sale|on sale|hot)\s*$)/iu;
const VARIANT = /\b(shades?|choose|colou?rs?)\b/i;
const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function cleanTitle(title: string, brandName: string): string {
  const segments = title.split('|').map((s) => s.trim()).filter(Boolean);
  let t = segments.find((s) => !PROMO.test(s) && !VARIANT.test(s)) ?? segments[0] ?? title;
  t = t.replace(/\p{Extended_Pictographic}/gu, '');
  t = t.replace(new RegExp(`^${escapeRe(brandName)}\\s+`, 'i'), '');
  t = t.replace(/\s*\((\d+\s*(pack|ea|sheets?|pcs?)[^)]*|\d+ea)\)/gi, '');
  t = t.replace(/\s+\d+(\.\d+)?\s?(ml|g|oz|fl\.? ?oz|ea)\b.*$/i, '');
  return t.replace(/\s{2,}/g, ' ').trim();
}

export function categorize(title: string, productType: string): Category {
  for (const [cat, re] of CATEGORY_RULES) if (re.test(title)) return cat;
  for (const [cat, re] of CATEGORY_RULES) if (re.test(productType)) return cat;
  return 'other';
}

export function fromShopify(items: ShopifyProduct[], brand: string, base: string): RawProduct[] {
  return items.map((p) => ({
    brand,
    handle: p.handle,
    title: p.title,
    productType: p.product_type ?? '',
    imageUrl: p.images?.[0]?.src ?? null,
    sourceUrl: `${base.replace(/\/$/, '')}/products/${p.handle}`,
  }));
}

/** Filter, clean, categorize and collapse size variants (first one wins). */
export function prepare(raw: RawProduct[], brandName: string): Candidate[] {
  const seen = new Set<string>();
  const out: Candidate[] = [];
  for (const p of raw) {
    if (!isSellableSingle(p)) continue;
    const name = cleanTitle(p.title, brandName);
    const key = name.toLowerCase();
    if (!name || seen.has(key)) continue;
    seen.add(key);
    out.push({ ...p, name, category: categorize(name, p.productType) });
  }
  return out;
}

export function selectCore(items: Candidate[], opts: { max: number; mode: 'ordered' | 'per-category' }): Candidate[] {
  if (opts.mode === 'ordered') return items.slice(0, opts.max);
  const buckets = new Map<Category, Candidate[]>();
  for (const p of items) buckets.set(p.category, [...(buckets.get(p.category) ?? []), p]);
  const out: Candidate[] = [];
  while (out.length < opts.max && [...buckets.values()].some((b) => b.length)) {
    for (const b of buckets.values()) {
      const next = b.shift();
      if (next) out.push(next);
      if (out.length === opts.max) break;
    }
  }
  return out;
}
