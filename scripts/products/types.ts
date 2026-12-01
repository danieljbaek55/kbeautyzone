import type { Category } from '../../src/lib/catalog';

/** One product as read from a brand site, before cleaning. */
export interface RawProduct {
  brand: string;
  handle: string;
  title: string;
  productType: string;
  imageUrl: string | null;
  sourceUrl: string;
}

/** A cleaned, categorized product that may go into the catalog. */
export interface Candidate extends RawProduct {
  name: string;
  category: Category;
}

export interface ShopifyProduct {
  title: string;
  handle: string;
  product_type?: string;
  images?: { src: string }[];
}

export type Source =
  | { brand: string; kind: 'shopify'; base: string; collection: string | null; mode: 'ordered' | 'per-category' }
  | { brand: string; kind: 'pages'; urls: string[] };
