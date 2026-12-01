/** Loads and validates every data file. A typo in src/data/*.json fails the build here. */
import storesJson from '../data/stores.json';
import groupsJson from '../data/groups.json';
import brandsJson from '../data/brands.json';
import productsJson from '../data/products.json';
import socialJson from '../data/social.json';
import { BrandSchema, GroupSchema, ProductSchema, SocialSchema, StoreSchema } from './schemas';
import type { Brand, Product, Store } from './catalog';

/** Fails the build if a product points at a brand or store that doesn't exist (e.g. a typo). */
export function checkRefs(products: Product[], brands: Brand[], stores: Store[]): void {
  const brandIds = new Set(brands.map((b) => b.id));
  const slugs = new Set(stores.map((s) => s.slug));
  for (const p of products) {
    if (!brandIds.has(p.brand)) throw new Error(`Product ${p.id}: unknown brand "${p.brand}" (see src/data/brands.json)`);
    for (const s of p.stores ?? []) if (!slugs.has(s)) throw new Error(`Product ${p.id}: unknown store "${s}" (see src/data/stores.json)`);
  }
}

export const stores = StoreSchema.array().parse(storesJson);
export const groups = GroupSchema.array().parse(groupsJson);
export const brands = BrandSchema.array().parse(brandsJson);
export const products = ProductSchema.array().parse(productsJson);
export const social = SocialSchema.array().parse(socialJson);
for (const s of social) if (s.product && !products.some((p) => p.id === s.product)) throw new Error(`Social post ${s.url}: unknown product "${s.product}"`);

checkRefs(products, brands, stores);

export const featuredProducts = products.filter((p) => p.featured);
export const contactEmail = 'kbeautyzoneVAMD@gmail.com';
