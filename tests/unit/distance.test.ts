import { describe, expect, it } from 'vitest';
import { distanceMiles, sortByDistance } from '../../src/lib/distance';
import { stores } from '../../src/lib/data';

const geo = (slug: string) => stores.find((s) => s.slug === slug)!.geo;

describe('distance', () => {
  it('Fairfax to Centreville is about 5.3 miles', () => {
    expect(distanceMiles(geo('fairfax'), geo('centreville'))).toBeCloseTo(5.3, 0);
    expect(Math.abs(distanceMiles(geo('fairfax'), geo('centreville')) - 5.3)).toBeLessThan(0.3);
  });
  it('from Columbia, MD: Ellicott City first, Centreville last', () => {
    const order = sortByDistance(stores, { lat: 39.2037, lng: -76.861 }).map((s) => s.slug);
    expect(order[0]).toBe('ellicott-city');
    expect(order[3]).toBe('centreville');
  });
  it('from Fairfax: Fairfax then Centreville, with miles attached', () => {
    const sorted = sortByDistance(stores, geo('fairfax'));
    expect(sorted.slice(0, 2).map((s) => s.slug)).toEqual(['fairfax', 'centreville']);
    expect(sorted[0].miles).toBe(0);
  });
  it('keeps input order on ties', () => {
    const a = { id: 'a', geo: { lat: 1, lng: 1 } };
    const b = { id: 'b', geo: { lat: 1, lng: 1 } };
    expect(sortByDistance([a, b], { lat: 0, lng: 0 }).map((x) => x.id)).toEqual(['a', 'b']);
  });
});
