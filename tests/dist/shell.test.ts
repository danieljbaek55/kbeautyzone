import { describe, expect, it } from 'vitest';
import { loadPage, text } from './helpers';
import { products, featuredProducts } from '../../src/lib/data';

const home = loadPage('/');

describe('header', () => {
  it('has the wordmark with Korean subtitle', () => {
    expect(text(home.querySelector('header .wordmark'))).toContain('K·BEAUTY ZONE');
    expect(text(home.querySelector('header .wordmark'))).toContain('케이뷰티존');
  });
  it('nav order is Stores · Products · Brands · The Edit · Our Story (hiding empty sections)', () => {
    const expected = ['Stores', ...(products.length ? ['Products'] : []), 'Brands', ...(featuredProducts.length ? ['The Edit'] : []), 'Our Story'];
    expect(home.querySelectorAll('header nav a').map((a) => text(a))).toEqual(expected);
  });
});

describe('footer', () => {
  const footer = home.querySelector('footer')!;
  it('lists all four store addresses and hours', () => {
    const t = text(footer);
    for (const s of ['10780 Fairfax Blvd', '13818 Braddock Rd', '3301 N Ridge Rd', '1063 W Patrick St']) expect(t).toContain(s);
    expect(t).toContain('Daily 10 AM – 7:30 PM');
  });
  it('has the contact email', () => {
    expect(footer.querySelector('a[href="mailto:kbeautyzoneVAMD@gmail.com"]')).not.toBeNull();
  });
});

describe('call button', () => {
  it('Frederick (one counter) dials directly', () => {
    const card = home.querySelector('footer [data-store="frederick"]')!;
    expect(card.querySelector('details.call')).toBeNull();
    expect(card.querySelector('a[href="tel:+12408314957"]')).not.toBeNull();
  });
  it('Fairfax (three counters) reveals all numbers, no JS needed', () => {
    const card = home.querySelector('footer [data-store="fairfax"]')!;
    const links = card.querySelectorAll('details.call a[href^="tel:"]');
    expect(links.map((a) => a.getAttribute('href'))).toEqual(['tel:+17032676669', 'tel:+17032771081', 'tel:+17033597080']);
    expect(text(links[0])).toContain('Aritaum');
  });
});
