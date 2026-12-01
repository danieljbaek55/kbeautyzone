import type { z } from 'astro/zod';
import type { BrandSchema, GroupSchema, ProductSchema, SocialSchema, StoreSchema, DayHoursSchema, GROUP_IDS, CATEGORIES } from './schemas';

export type GroupId = (typeof GROUP_IDS)[number];
export type Category = (typeof CATEGORIES)[number];
export type DayHours = z.infer<typeof DayHoursSchema>;
export type Store = z.infer<typeof StoreSchema>;
export type Group = z.infer<typeof GroupSchema>;
export type Brand = z.infer<typeof BrandSchema>;
export type Product = z.infer<typeof ProductSchema>;
export type SocialPost = z.infer<typeof SocialSchema>;

export function storesForGroup(stores: Store[], group: GroupId): Store[] {
  return stores.filter((s) => s.groups.includes(group));
}

export function storesForProduct(p: Product, brands: Brand[], stores: Store[]): Store[] {
  if (p.stores?.length) return stores.filter((s) => p.stores!.includes(s.slug));
  const brand = brands.find((b) => b.id === p.brand);
  return brand ? storesForGroup(stores, brand.group) : [];
}

export function brandsByGroup(brands: Brand[]): Map<GroupId, Brand[]> {
  const m = new Map<GroupId, Brand[]>();
  for (const b of brands) m.set(b.group, [...(m.get(b.group) ?? []), b]);
  return m;
}
