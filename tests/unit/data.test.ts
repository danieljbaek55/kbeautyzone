import { describe, expect, it } from 'vitest';
import storesJson from '../../src/data/stores.json';
import groupsJson from '../../src/data/groups.json';
import brandsJson from '../../src/data/brands.json';
import productsJson from '../../src/data/products.json';
import { StoreSchema, GroupSchema, BrandSchema, ProductSchema } from '../../src/lib/schemas';

const AI_IMAGES = /(Fairfax1|Fairfax2|Ellicott1|Ellicott2|Fredrick|Centreville\.png|ChatGPT|BannerImage|Logo\.png)/i;

describe('data files', () => {
  const stores = storesJson.map((s) => StoreSchema.parse(s));
  const groups = groupsJson.map((g) => GroupSchema.parse(g));
  const brands = brandsJson.map((b) => BrandSchema.parse(b));
  const products = productsJson.map((p) => ProductSchema.parse(p));

  it('has the four stores in order', () => {
    expect(stores.map((s) => s.slug)).toEqual(['fairfax', 'centreville', 'ellicott-city', 'frederick']);
  });
  it('every store is open daily 10:00–19:30', () => {
    for (const s of stores) for (const d of Object.values(s.hours)) expect(d).toEqual({ open: '10:00', close: '19:30' });
  });
  it('store groups and brand groups exist', () => {
    const ids = new Set(groups.map((g) => g.id));
    for (const s of stores) for (const g of s.groups) expect(ids).toContain(g);
    for (const b of brands) expect(ids).toContain(b.group);
  });
  it('every product brand exists and ids are unique', () => {
    const brandIds = new Set(brands.map((b) => b.id));
    for (const p of products) expect(brandIds).toContain(p.brand);
    expect(new Set(products.map((p) => p.id)).size).toBe(products.length);
  });
  it('no store uses an AI-generated photo', () => {
    for (const s of stores) for (const p of s.photos) expect(p.src).not.toMatch(AI_IMAGES);
  });
  it('Centreville location in H Mart is unconfirmed', () => {
    expect(stores.find((s) => s.slug === 'centreville')!.locationNote).toBeNull();
  });
});
