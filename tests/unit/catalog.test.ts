import { describe, expect, it } from 'vitest';
import { stores, brands } from '../../src/lib/data';
import { storesForGroup, storesForProduct, brandsByGroup, homePicks, type Product } from '../../src/lib/catalog';

const product = (brand: string, extra: Partial<Product> = {}): Product => ({
  id: `${brand}--x`, brand, name: 'X', category: 'other', image: 'x.jpg',
  sourceUrl: 'https://example.com/x', featured: false, ...extra,
});
const slugs = (s: { slug: string }[]) => s.map((x) => x.slug);

describe('which stores carry what', () => {
  it('Sulwhasoo is an Aritaum brand: Fairfax and Ellicott City', () => {
    expect(slugs(storesForProduct(product('sulwhasoo'), brands, stores))).toEqual(['fairfax', 'ellicott-city']);
  });
  it('K-Beauty Zone Collection brands are in every store', () => {
    expect(slugs(storesForProduct(product('cosrx'), brands, stores))).toEqual(['fairfax', 'centreville', 'ellicott-city', 'frederick']);
  });
  it('a per-product store override wins', () => {
    expect(slugs(storesForProduct(product('cosrx', { stores: ['frederick'] }), brands, stores))).toEqual(['frederick']);
  });
  it('Clé de Peau is Centreville only', () => {
    expect(slugs(storesForProduct(product('cle-de-peau'), brands, stores))).toEqual(['centreville']);
  });
  it('Nature Collection is in all four stores', () => {
    expect(slugs(storesForGroup(stores, 'nature-collection'))).toEqual(['fairfax', 'centreville', 'ellicott-city', 'frederick']);
  });
  it('groups brands by counter', () => {
    const g = brandsByGroup(brands);
    expect(g.get('aritaum')!.map((b) => b.name)).toEqual(['Sulwhasoo', 'IOPE', 'Hanyul', 'Laneige', 'Innisfree']);
  });
});

describe('home shelf picks', () => {
  const b = (id: string) => ({ id, name: id, group: 'kbz-collection' as const, url: 'https://example.com', logo: undefined });
  it('featured products come first, then one per brand in brand order, up to n', () => {
    const ps = [product('a', { id: 'a1' }), product('a', { id: 'a2' }), product('b', { id: 'b1' }), product('c', { id: 'c1', featured: true }), product('d', { id: 'd1' })];
    expect(homePicks(ps, [b('a'), b('b'), b('c'), b('d')] as never, 3).map((p) => p.id)).toEqual(['c1', 'a1', 'b1']);
  });
  it('prefers a category not shown yet, so the row is not all cleansers', () => {
    const ps = [product('a', { id: 'a1', category: 'cleanser' }), product('b', { id: 'b1', category: 'cleanser' }), product('b', { id: 'b2', category: 'serum' })];
    expect(homePicks(ps, [b('a'), b('b')] as never, 8).map((p) => p.id)).toEqual(['a1', 'b2']);
  });
  it('skips brands with no products and never repeats a product', () => {
    const ps = [product('a', { id: 'a1', featured: true }), product('c', { id: 'c1' })];
    expect(homePicks(ps, [b('a'), b('b'), b('c')] as never, 8).map((p) => p.id)).toEqual(['a1', 'c1']);
  });
});
