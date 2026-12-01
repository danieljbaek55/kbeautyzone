import { beforeEach, describe, expect, it } from 'vitest';
import { initUseLocation } from '../../src/scripts/use-location';
import { storeListHtml } from './fixtures';

const order = () => [...document.querySelectorAll('[data-store-list] > [data-store]')].map((e) => e.getAttribute('data-store'));
const btn = () => document.querySelector<HTMLButtonElement>('[data-use-location]')!;
const list = () => document.querySelector<HTMLElement>('[data-store-list]')!;
const note = () => document.querySelector<HTMLElement>('[data-location-note]')!;
const fakeGeo = (result: { lat: number; lng: number } | 'error') => ({
  getCurrentPosition: (ok: PositionCallback, err?: PositionErrorCallback | null) =>
    result === 'error'
      ? err?.({ code: 1, message: 'denied' } as GeolocationPositionError)
      : ok({ coords: { latitude: result.lat, longitude: result.lng } } as GeolocationPosition),
}) as unknown as Geolocation;

beforeEach(() => { document.body.innerHTML = storeListHtml(); });

describe('use my location', () => {
  it('reorders nearest first and shows miles', () => {
    initUseLocation(btn(), list(), fakeGeo({ lat: 39.2037, lng: -76.861 }));
    btn().click();
    expect(order()[0]).toBe('ellicott-city');
    expect(order()[3]).toBe('centreville');
    expect(document.querySelector('[data-store="ellicott-city"] [data-miles]')!.textContent).toBe('~6 mi');
    expect(note().hidden).toBe(true);
  });
  it('leaves order alone and shows a quiet note when denied', () => {
    initUseLocation(btn(), list(), fakeGeo('error'));
    btn().click();
    expect(order()).toEqual(['fairfax', 'centreville', 'ellicott-city', 'frederick']);
    expect(note().hidden).toBe(false);
    expect(note().textContent).toBe("Couldn't get your location, so all stores are shown.");
  });
  it('says "Locating…" while waiting and restores the label after', () => {
    let resolve!: () => void;
    const slowGeo = { getCurrentPosition: (ok: PositionCallback) => { resolve = () => ok({ coords: { latitude: 39.2, longitude: -76.86 } } as GeolocationPosition); } } as unknown as Geolocation;
    initUseLocation(btn(), list(), slowGeo);
    const label = btn().textContent;
    btn().click();
    expect(btn().textContent).toBe('Locating…');
    expect(btn().getAttribute('aria-busy')).toBe('true');
    resolve();
    expect(btn().textContent).toBe(label);
    expect(btn().hasAttribute('aria-busy')).toBe(false);
  });
  it('scrolls the list into view when the button asks for it (hero button on phones)', () => {
    let scrolled = false;
    list().scrollIntoView = () => { scrolled = true; };
    btn().setAttribute('data-scroll', '');
    initUseLocation(btn(), list(), fakeGeo({ lat: 39.2037, lng: -76.861 }));
    btn().click();
    expect(scrolled).toBe(true);
  });
  it('hides the button when geolocation is unsupported', () => {
    initUseLocation(btn(), list(), undefined);
    expect(btn().hidden).toBe(true);
  });
});
