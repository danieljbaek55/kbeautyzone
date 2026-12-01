import type { Category } from '../../src/lib/catalog';
import type { Candidate, RawProduct, ShopifyProduct } from './types';

/* ---- Tunables: edit these lists to change what the sync keeps. ---- */

/** Product types that are never single retail products. */
export const DROP_TYPES = /^(bundle|set|sample|skincare set|lip care set|custom bundle|freegift_hidden|hidden|beauty tools|gift)$/i;

/** Title words that mean a set, sample, gift or merch. */
export const DROP_TITLE = /\b(set|sets|bundle|kit|duo|trio|sample|samples|gift|pouch|keychain|mirror|comb|lamp|trunk|jewel box|hair clip|tote|routine)\b|\[deal\]|\bmini\b|\brefill\b|official store only|online (only|exclusive)|web exclusive/i;

const PRODUCT_NOUN = /\b(cleanser|cleansing|toner|cream|serum|lotion|mask|sunscreen|balm|oil|pad|essence|ampoule|emulsion|foam|mist)\b/i;

/** Decisive words, checked in order: the first match wins. */
export const CATEGORY_OVERRIDES: [Category, RegExp][] = [
  ['eye-lip', /\b(eye|eyes|lip|lips)\b/i],
  ['cleanser', /\b(cleanser|cleansing|cleanse|wash|micellar)\b/i],
  ['makeup', /\b(cushion|foundation|blush|blusher|cheek|pact|powder|primer|concealer|lipstick|fixer|bb|cc)\b/i],
  ['sunscreen', /\b(spf\d*|sunscreen|sun|uv|dayscreen|suncream)\b/i],
  ['mask', /\bmasks?\b|\bsheet\b|\bpatch(es)?\b/i],
  ['makeup', /\b(tint|tinted)\b/i],
];
/** Product nouns: when several appear, the last one names the product ("Cream Skin Milky Toner" is a toner). */
export const CATEGORY_NOUNS: [Category, RegExp][] = [
  ['cleanser', /\bfoam\b/gi],
  ['toner', /\b(toner|water|mist|softener|pads?)\b/gi],
  ['serum', /\b(serum|essence|ampoule|concentrate|booster)\b/gi],
  ['moisturizer', /\b(cream|lotion|emulsion|moisturi[sz]er|balm|gel|milk)\b/gi],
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

const KEEP_CAPS = new Set(['PDRN', 'SPF', 'BHA', 'AHA', 'PHA', 'NMF', 'UV', 'EX', 'LX', 'BB', 'CC', 'PA']);
/** "AIRY-LIGHT OIL CONTROL" → "Airy-Light Oil Control"; lone shouty words like "EXOSOME" → "Exosome"; acronyms stay. */
function softenCaps(t: string): string {
  const shouting = (t.match(/\b[A-Z]{3,}\b/g) ?? []).filter((w) => !KEEP_CAPS.has(w)).length >= 3;
  const min = shouting ? 3 : 4;
  return t.replace(/\b[A-Z][A-Z-]+\b/g, (w) =>
    KEEP_CAPS.has(w) || w.replace(/-/g, '').length < min ? w : w.split('-').map((p) => p[0] + p.slice(1).toLowerCase()).join('-'),
  );
}

const PROMO = /(\p{Extended_Pictographic}|^\s*(top\s*\d+|best\s*seller.*|new|sale|on sale|hot)\s*$)/iu;
const VARIANT = /\b(shades?|choose|colou?rs?)\b/i;
const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function cleanTitle(title: string, brandName: string): string {
  const segments = title.split('|').map((s) => s.trim()).filter(Boolean);
  let t = segments.find((s) => !PROMO.test(s) && !VARIANT.test(s)) ?? segments[0] ?? title;
  t = t.replace(/\p{Extended_Pictographic}/gu, '');
  t = t.replace(/\[[^\]]*\]\s*/g, '');
  t = t.replace(/\s+[–—-]\s+.*$/, '');
  const tail = t.match(/\s+(with|for)\s+(.*)$/i);
  if (tail && tail[2].trim().split(/\s+/).length >= 2 && PRODUCT_NOUN.test(t.slice(0, tail.index))) t = t.slice(0, tail.index);
  t = softenCaps(t);
  t = t.replace(new RegExp(`^${escapeRe(brandName)}\\s+`, 'i'), '');
  t = t.replace(/\s*\((\d+\s*(pack|ea|sheets?|pcs?)[^)]*|\d+ea)\)/gi, '');
  t = t.replace(/\s+\d+(\.\d+)?\s?(ml|g|oz|fl\.? ?oz|ea)\b.*$/i, '');
  return t.replace(/\s{2,}/g, ' ').trim();
}

function classify(text: string): Category | null {
  for (const [cat, re] of CATEGORY_OVERRIDES) if (re.test(text)) return cat;
  let best: { cat: Category; at: number } | null = null;
  for (const [cat, re] of CATEGORY_NOUNS) {
    for (const m of text.matchAll(re)) if (!best || m.index! > best.at) best = { cat, at: m.index! };
  }
  return best?.cat ?? null;
}

export function categorize(title: string, productType: string): Category {
  return classify(title) ?? classify(productType) ?? 'other';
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
