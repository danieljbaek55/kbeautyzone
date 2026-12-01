import { describe, expect, it } from 'vitest';
import { checkRefs } from '../../src/lib/data';
import { stores, brands } from '../../src/lib/data';
import type { Product } from '../../src/lib/catalog';

const p = (extra: Partial<Product>): Product => ({ id: 'x--y', brand: 'cosrx', name: 'Y', category: 'other', image: 'cosrx/y.jpg', sourceUrl: 'https://x.com/y', featured: false, ...extra });

describe('checkRefs', () => {
  it('accepts real brand ids and store slugs', () => {
    expect(() => checkRefs([p({ stores: ['fairfax'] })], brands, stores)).not.toThrow();
  });
  it('rejects a typo in a brand id', () => {
    expect(() => checkRefs([p({ brand: 'cosr' })], brands, stores)).toThrow(/x--y.*unknown brand "cosr"/);
  });
  it('rejects a typo in a store slug', () => {
    expect(() => checkRefs([p({ stores: ['fairfx'] })], brands, stores)).toThrow(/x--y.*unknown store "fairfx"/);
  });
});
