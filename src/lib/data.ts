/** Loads and validates every data file. A typo in src/data/*.json fails the build here. */
import storesJson from '../data/stores.json';
import groupsJson from '../data/groups.json';
import brandsJson from '../data/brands.json';
import productsJson from '../data/products.json';
import { BrandSchema, GroupSchema, ProductSchema, StoreSchema } from './schemas';

export const stores = StoreSchema.array().parse(storesJson);
export const groups = GroupSchema.array().parse(groupsJson);
export const brands = BrandSchema.array().parse(brandsJson);
export const products = ProductSchema.array().parse(productsJson);

export const featuredProducts = products.filter((p) => p.featured);
export const contactEmail = 'kbeautyzoneVAMD@gmail.com';
