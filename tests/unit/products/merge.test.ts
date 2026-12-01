import { describe, expect, it } from 'vitest';
import { mergeCatalog } from '../../../scripts/products/merge';
import type { Candidate } from '../../../scripts/products/types';
import type { Product, Brand } from '../../../src/lib/catalog';

const brands: Brand[] = [
  { id: 'cosrx', name: 'COSRX', group: 'kbz-collection' },
  { id: 'anua', name: 'Anua', group: 'kbz-collection' },
];
const cand = (brand: string, handle: string, name = handle): Candidate => ({
  brand, handle, title: name, productType: '', imageUrl: `https://cdn.shopify.com/${handle}.png?v=1`,
  sourceUrl: `https://${brand}.com/products/${handle}`, name, category: 'serum',
});
const prod = (brand: string, handle: string, extra: Partial<Product> = {}): Product => ({
  id: `${brand}--${handle}`, brand, name: handle, category: 'serum', image: `${brand}/${handle}.png`,
  sourceUrl: `https://${brand}.com/products/${handle}`, featured: false, ...extra,
});

describe('mergeCatalog', () => {
  it('turns candidates into products with stable ids and image paths', () => {
    const { products } = mergeCatalog({ existing: [], scraped: new Map([['cosrx', [cand('cosrx', 'snail-96')]]]), manual: [], exclusions: [], brands });
    expect(products).toEqual([prod('cosrx', 'snail-96', { image: 'cosrx/snail-96.png' })]);
  });
  it('never re-adds an excluded product', () => {
    const { products, report } = mergeCatalog({
      existing: [], scraped: new Map([['cosrx', [cand('cosrx', 'a'), cand('cosrx', 'b')]]]), manual: [], exclusions: ['cosrx--a'], brands,
    });
    expect(products.map((p) => p.id)).toEqual(['cosrx--b']);
    expect(report.cosrx).toEqual({ kept: 1, dropped: 1, failed: false });
  });
  it('keeps featured, note and store overrides across re-syncs', () => {
    const existing = [prod('cosrx', 'a', { featured: true, note: 'Staff fave', stores: ['fairfax'] })];
    const { products } = mergeCatalog({ existing, scraped: new Map([['cosrx', [cand('cosrx', 'a', 'A renamed')]]]), manual: [], exclusions: [], brands });
    expect(products[0]).toMatchObject({ name: 'A renamed', featured: true, note: 'Staff fave', stores: ['fairfax'] });
  });
  it('keeps a brand’s existing products when its site fails', () => {
    const existing = [prod('anua', 'heartleaf-toner')];
    const { products, report } = mergeCatalog({
      existing, scraped: new Map<string, Candidate[] | Error>([['anua', new Error('403')]]), manual: [], exclusions: [], brands,
    });
    expect(products.map((p) => p.id)).toEqual(['anua--heartleaf-toner']);
    expect(report.anua.failed).toBe(true);
  });
  it('keeps brands that were not synced this run', () => {
    const existing = [prod('anua', 'x')];
    const { products } = mergeCatalog({ existing, scraped: new Map([['cosrx', [cand('cosrx', 'a')]]]), manual: [], exclusions: [], brands });
    expect(products.map((p) => p.id).sort()).toEqual(['anua--x', 'cosrx--a']);
  });
  it('manual products always win over scraped ones', () => {
    const manual = [prod('cosrx', 'a', { name: 'Hand-written name' })];
    const { products } = mergeCatalog({ existing: [], scraped: new Map([['cosrx', [cand('cosrx', 'a')]]]), manual, exclusions: [], brands });
    expect(products).toHaveLength(1);
    expect(products[0].name).toBe('Hand-written name');
  });
  it('drops products whose brand is unknown', () => {
    const { products } = mergeCatalog({ existing: [prod('ghost', 'x')], scraped: new Map(), manual: [], exclusions: [], brands });
    expect(products).toEqual([]);
  });
  it('keeps a featured pick (or one with a note/store override) that fell off the bestseller list', () => {
    const existing = [prod('cosrx', 'old-fave', { featured: true }), prod('cosrx', 'noted', { note: 'Ask for a sample' }), prod('cosrx', 'plain')];
    const { products } = mergeCatalog({ existing, scraped: new Map([['cosrx', [cand('cosrx', 'new-one')]]]), manual: [], exclusions: [], brands });
    expect(products.map((p) => p.id).sort()).toEqual(['cosrx--new-one', 'cosrx--noted', 'cosrx--old-fave']);
  });
  it('an excluded featured product is still removed', () => {
    const existing = [prod('cosrx', 'old-fave', { featured: true })];
    const { products } = mergeCatalog({ existing, scraped: new Map([['cosrx', [cand('cosrx', 'x')]]]), manual: [], exclusions: ['cosrx--old-fave'], brands });
    expect(products.map((p) => p.id)).toEqual(['cosrx--x']);
  });
  it('a brand that returns zero products keeps its old ones and is reported as failed', () => {
    const existing = [prod('anua', 'heartleaf-toner')];
    const { products, report } = mergeCatalog({ existing, scraped: new Map([['anua', []]]), manual: [], exclusions: [], brands });
    expect(products.map((p) => p.id)).toEqual(['anua--heartleaf-toner']);
    expect(report.anua.failed).toBe(true);
  });
  it('keeps products whose own page failed this run', () => {
    const existing = [prod('cosrx', 'a'), prod('cosrx', 'b')];
    const { products } = mergeCatalog({
      existing, scraped: new Map([['cosrx', [cand('cosrx', 'a')]]]), manual: [], exclusions: [], brands,
      failedUrls: ['https://cosrx.com/products/b'],
    });
    expect(products.map((p) => p.id).sort()).toEqual(['cosrx--a', 'cosrx--b']);
  });
});
