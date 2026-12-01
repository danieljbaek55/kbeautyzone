import type { Store } from './catalog';

const DAY_NAMES = { mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday', thu: 'Thursday', fri: 'Friday', sat: 'Saturday', sun: 'Sunday' } as const;
export const SITE = 'https://www.kbeautyzone.com';

/** schema.org data for one store, so search shows hours/phone/map for "K-Beauty Zone <city>". */
export function storeJsonLd(store: Store): Record<string, unknown> {
  const days = Object.keys(DAY_NAMES) as (keyof typeof DAY_NAMES)[];
  return {
    '@context': 'https://schema.org',
    '@type': ['Store', 'HealthAndBeautyBusiness'],
    name: `K-Beauty Zone ${store.city}`,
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
