import { z } from 'astro/zod';

export const GROUP_IDS = ['aritaum', 'nature-collection', 'shiseido', 'cle-de-peau', 'kbz-collection'] as const;
export const CATEGORIES = ['cleanser', 'toner', 'serum', 'moisturizer', 'sunscreen', 'mask', 'eye-lip', 'makeup', 'other'] as const;
export const CATEGORY_LABELS: Record<(typeof CATEGORIES)[number], string> = {
  cleanser: 'Cleanser',
  toner: 'Toner',
  serum: 'Essence & Serum',
  moisturizer: 'Moisturizer',
  sunscreen: 'Sunscreen',
  mask: 'Mask',
  'eye-lip': 'Eye & Lip',
  makeup: 'Makeup',
  other: 'Other',
};

const hhmm = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
export const DayHoursSchema = z.object({ open: hhmm, close: hhmm }).nullable();
const week = z.object({
  mon: DayHoursSchema, tue: DayHoursSchema, wed: DayHoursSchema, thu: DayHoursSchema,
  fri: DayHoursSchema, sat: DayHoursSchema, sun: DayHoursSchema,
});

export const StoreSchema = z.object({
  slug: z.string().regex(/^[a-z-]+$/),
  city: z.string(),
  state: z.enum(['VA', 'MD']),
  locationNote: z.string().nullable(),
  address: z.object({ street: z.string(), city: z.string(), state: z.string(), zip: z.string() }),
  geo: z.object({ lat: z.number(), lng: z.number() }),
  hours: week,
  overrides: z.array(z.object({
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    hours: DayHoursSchema,
    note: z.string().optional(),
  })),
  counters: z.array(z.object({ name: z.string(), phone: z.string().regex(/^\d{3}-\d{3}-\d{4}$/) })).min(1),
  groups: z.array(z.enum(GROUP_IDS)).min(1),
  photos: z.array(z.object({ src: z.string(), alt: z.string().min(1) })),
  mapsUrl: z.string().url(),
});

export const GroupSchema = z.object({ id: z.enum(GROUP_IDS), name: z.string() });
export const BrandSchema = z.object({ id: z.string().regex(/^[a-z0-9-]+$/), name: z.string(), group: z.enum(GROUP_IDS) });
export const SocialSchema = z.object({
  platform: z.enum(['instagram', 'tiktok']),
  url: z.string().url(),
  handle: z.string(),
  caption: z.string(),
  product: z.string().optional(),
});

export const ProductSchema = z.object({
  id: z.string(),
  brand: z.string(),
  name: z.string().min(1),
  category: z.enum(CATEGORIES),
  image: z.string(),
  sourceUrl: z.string().url(),
  featured: z.boolean(),
  note: z.string().optional(),
  stores: z.array(z.string()).optional(),
});
