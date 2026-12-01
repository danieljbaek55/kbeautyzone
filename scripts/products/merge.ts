import type { Brand, Product } from '../../src/lib/catalog';
import type { Candidate } from './types';

export interface MergeInput {
  existing: Product[];
  scraped: Map<string, Candidate[] | Error>;
  manual: Product[];
  exclusions: string[];
  brands: Brand[];
  /** Product page URLs that could not be read this run; their existing products are kept. */
  failedUrls?: string[];
}
export type MergeReport = Record<string, { kept: number; dropped: number; failed: boolean }>;

export const productId = (brand: string, handle: string) => `${brand}--${handle}`;

export function imageExt(url: string): string {
  const m = new URL(url).pathname.match(/\.(jpe?g|png|webp|avif|gif)$/i);
  return m ? `.${m[1].toLowerCase()}` : '.jpg';
}

export function mergeCatalog({ existing, scraped, manual, exclusions, brands, failedUrls = [] }: MergeInput): { products: Product[]; report: MergeReport } {
  const excluded = new Set(exclusions);
  const prior = new Map(existing.map((p) => [p.id, p]));
  const manualIds = new Set(manual.map((p) => p.id));
  const report: MergeReport = {};
  const out: Product[] = [];

  for (const brand of brands) {
    const raw = scraped.get(brand.id);
    // A site that answers with zero products has almost certainly changed; don't wipe the brand.
    const result = Array.isArray(raw) && raw.length === 0 ? new Error('no products returned') : raw;
    if (result === undefined || result instanceof Error) {
      out.push(...existing.filter((p) => p.brand === brand.id && !excluded.has(p.id) && !manualIds.has(p.id)));
      if (result instanceof Error) report[brand.id] = { kept: out.filter((p) => p.brand === brand.id).length, dropped: 0, failed: true };
      continue;
    }
    let dropped = 0;
    for (const c of result) {
      const id = productId(brand.id, c.handle);
      if (excluded.has(id)) { dropped++; continue; }
      if (manualIds.has(id)) continue;
      const before = prior.get(id);
      out.push({
        id,
        brand: brand.id,
        name: c.name,
        category: c.category,
        image: `${brand.id}/${c.handle}${c.imageUrl ? imageExt(c.imageUrl) : '.jpg'}`,
        sourceUrl: c.sourceUrl,
        featured: before?.featured ?? false,
        ...(before?.note ? { note: before.note } : {}),
        ...(before?.stores ? { stores: before.stores } : {}),
      });
    }
    // Keep what Daniel curated (featured / note / store override) and anything whose page failed this run.
    const fresh = new Set(result.map((c) => productId(brand.id, c.handle)));
    const failed = new Set(failedUrls);
    for (const p of existing) {
      if (p.brand !== brand.id || fresh.has(p.id) || excluded.has(p.id) || manualIds.has(p.id)) continue;
      if (p.featured || p.note || p.stores || failed.has(p.sourceUrl)) out.push(p);
    }
    report[brand.id] = { kept: out.filter((p) => p.brand === brand.id).length, dropped, failed: false };
  }

  const known = new Set(brands.map((b) => b.id));
  out.push(...manual.filter((p) => known.has(p.brand)));
  return { products: out, report };
}
