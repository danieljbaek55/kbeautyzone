import type { Store } from './catalog';
import { stores as allStores, contactEmail } from './data';

const DAY_NAMES = { mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday', thu: 'Thursday', fri: 'Friday', sat: 'Saturday', sun: 'Sunday' } as const;
export const SITE = 'https://www.kbeautyzone.com';
export const ORG_ID = `${SITE}/#org`;
/** Ways people type the name: with/without hyphen and space, and in Korean. */
export const NAME_VARIANTS = ['KBeauty Zone', 'K Beauty Zone', 'KBeautyZone', '케이뷰티존'];

/** schema.org data for one store, so search shows hours/phone/map for "K-Beauty Zone <city>". */
export function storeJsonLd(store: Store): Record<string, unknown> {
  const days = Object.keys(DAY_NAMES) as (keyof typeof DAY_NAMES)[];
  return {
    '@context': 'https://schema.org',
    '@type': ['Store', 'HealthAndBeautyBusiness'],
    name: `K-Beauty Zone ${store.city}`,
    alternateName: NAME_VARIANTS.map((n) => `${n} ${store.city}`),
    parentOrganization: { '@id': ORG_ID },
    url: `${SITE}/stores/${store.slug}/`,
    telephone: `+1-${store.counters[0].phone}`,
    address: {
      '@type': 'PostalAddress',
      streetAddress: store.address.street,
      addressLocality: store.address.city,
      addressRegion: store.address.state,
      postalCode: store.address.zip,
      addressCountry: 'US',
    },
    geo: { '@type': 'GeoCoordinates', latitude: store.geo.lat, longitude: store.geo.lng },
    containedInPlace: { '@type': 'GroceryStore', name: `H Mart ${store.city}` },
    openingHoursSpecification: days
      .filter((d) => store.hours[d])
      .map((d) => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: DAY_NAMES[d], opens: store.hours[d]!.open, closes: store.hours[d]!.close })),
    hasMap: store.mapsUrl,
  };
}

/** The business as a whole, tying the four counters together. */
export function orgJsonLd(stores: Store[] = allStores): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': ORG_ID,
    name: 'K-Beauty Zone',
    alternateName: NAME_VARIANTS,
    url: `${SITE}/`,
    logo: `${SITE}/icon-512.png`,
    email: contactEmail,
    description: 'Family-owned Korean beauty counters inside H Mart in Virginia and Maryland.',
    areaServed: ['Virginia', 'Maryland'],
    subOrganization: stores.map((s) => ({ '@type': 'Store', name: `K-Beauty Zone ${s.city}`, url: `${SITE}/stores/${s.slug}/` })),
  };
}

/** Site name Google shows above results. */
export function websiteJsonLd(): Record<string, unknown> {
  return { '@context': 'https://schema.org', '@type': 'WebSite', name: 'K-Beauty Zone', alternateName: NAME_VARIANTS, url: `${SITE}/`, publisher: { '@id': ORG_ID } };
}
