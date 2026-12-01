import { describe, expect, it } from 'vitest';
import { storeJsonLd } from '../../src/lib/jsonld';
import { stores } from '../../src/lib/data';

const fairfax = stores.find((s) => s.slug === 'fairfax')!;

describe('storeJsonLd', () => {
  const ld = storeJsonLd(fairfax) as any;
  it('is a beauty store inside H Mart', () => {
    expect(ld['@type']).toEqual(['Store', 'HealthAndBeautyBusiness']);
    expect(ld.name).toBe('K-Beauty Zone Fairfax');
    expect(ld.containedInPlace).toEqual({ '@type': 'GroceryStore', name: 'H Mart Fairfax' });
  });
  it('has address, geo, phone and canonical url', () => {
    expect(ld.address).toMatchObject({ '@type': 'PostalAddress', streetAddress: '10780 Fairfax Blvd', addressLocality: 'Fairfax', addressRegion: 'VA', postalCode: '22030', addressCountry: 'US' });
    expect(ld.geo).toMatchObject({ '@type': 'GeoCoordinates', latitude: 38.857815 });
    expect(ld.telephone).toBe('+1-703-267-6669');
    expect(ld.url).toBe('https://www.kbeautyzone.com/stores/fairfax/');
  });
  it('opening hours 10:00–19:30 every day', () => {
    expect(ld.openingHoursSpecification).toHaveLength(7);
    for (const h of ld.openingHoursSpecification) expect(h).toMatchObject({ '@type': 'OpeningHoursSpecification', opens: '10:00', closes: '19:30' });
    expect(ld.openingHoursSpecification.map((h: any) => h.dayOfWeek)).toEqual(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']);
  });
});
