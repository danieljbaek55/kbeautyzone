import type { Brand, Product } from '../../src/lib/catalog';
import type { Candidate } from './types';

export interface MergeInput {
  existing: Product[];
  scraped: Map<string, Candidate[] | Error>;
  manual: Product[];
  exclusions: string[];
  brands: Brand[];
}
export type MergeReport = Record<string, { kept: number; dropped: number; failed: boolean }>;

export const productId = (brand: string, handle: string) => `${brand}--${handle}`;

export function imageExt(url: string): string {
  const m = new URL(url).pathname.match(/\.(jpe?g|png|webp|avif|gif)$/i);
  return m ? `.${m[1].toLowerCase()}` : '.jpg';
}

export function mergeCatalog({ existing, scraped, manual, exclusions, brands }: MergeInput): { products: Product[]; report: MergeReport } {
  const excluded = new Set(exclusions);
  const prior = new Map(existing.map((p) => [p.id, p]));
  const manualIds = new Set(manual.map((p) => p.id));
  const report: MergeReport = {};
  const out: Product[] = [];

  for (const brand of brands) {
    const result = scraped.get(brand.id);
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
    report[brand.id] = { kept: result.length - dropped, dropped, failed: false };
  }

  const known = new Set(brands.map((b) => b.id));
  out.push(...manual.filter((p) => known.has(p.brand)));
  return { products: out, report };
}
