import { describe, expect, it } from 'vitest';
import { stores, brands } from '../../src/lib/data';
import { storesForGroup, storesForProduct, brandsByGroup, type Product } from '../../src/lib/catalog';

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
