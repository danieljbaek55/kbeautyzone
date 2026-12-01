import { describe, expect, it } from 'vitest';
import { BASE, loadPage, text } from './helpers';
import { products, featuredProducts } from '../../src/lib/data';

const home = loadPage('/');

describe('header', () => {
  it('has the wordmark with Korean subtitle', () => {
    expect(text(home.querySelector('header .wordmark'))).toContain('K·BEAUTY ZONE');
    expect(text(home.querySelector('header .wordmark'))).toContain('케이뷰티존');
  });
  it('nav order is Home · Stores · Products · Brands · The Edit · Our Story (hiding empty sections)', () => {
    const expected = ['Home', 'Stores', ...(products.length ? ['Products'] : []), 'Brands', ...(featuredProducts.length ? ['The Edit'] : []), 'Our Story'];
    expect(home.querySelectorAll('header nav a').map((a) => text(a))).toEqual(expected);
  });
});

describe('header details', () => {
  it('Home is marked current only on the home page', () => {
    expect(home.querySelector('header nav a[aria-current="page"]')!.textContent.trim()).toBe('Home');
    const stores = loadPage('/stores/');
    expect(stores.querySelector('header nav a[aria-current="page"]')!.textContent.trim()).toBe('Stores');
  });
  it('no "VA · MD" region tag in the header', () => {
    expect(text(home.querySelector('header'))).not.toContain('VA · MD');
  });
});

describe('footer (light: links to each store, not full store blocks)', () => {
  const footer = home.querySelector('footer')!;
  it('links to each store page by city', () => {
    const links = footer.querySelectorAll('a[href*="/stores/"]').filter((a) => /stores\/[a-z-]+\/$/.test(a.getAttribute('href')!));
    expect(links.map((a) => a.getAttribute('href'))).toEqual(['fairfax', 'centreville', 'ellicott-city', 'frederick'].map((s) => `${BASE}stores/${s}/`));
    expect(links.map((a) => text(a))).toEqual(['Fairfax, VA', 'Centreville, VA', 'Ellicott City, MD', 'Frederick, MD']);
  });
  it('shows hours once and the contact email', () => {
    expect(text(footer)).toContain('Open daily 10 AM – 7:30 PM');
    expect(footer.querySelector('a[href="mailto:kbeautyzoneVAMD@gmail.com"]')).not.toBeNull();
  });
  it('does not repeat street addresses, directions or phone menus', () => {
    const t = text(footer);
    for (const s of ['10780 Fairfax Blvd', '13818 Braddock Rd', '3301 N Ridge Rd', '1063 W Patrick St']) expect(t).not.toContain(s);
    expect(footer.querySelectorAll('a[href^="tel:"]').length).toBe(0);
    expect(footer.querySelectorAll('details.call').length).toBe(0);
    expect(t).not.toContain('Directions');
  });
});

describe('call button', () => {
  it('Frederick (one counter) dials directly', () => {
    const card = home.querySelector('main [data-store="frederick"]')!;
    expect(card.querySelector('details.call')).toBeNull();
    expect(card.querySelector('a[href="tel:+12408314957"]')).not.toBeNull();
  });
  it('Fairfax (three counters) reveals all numbers, no JS needed', () => {
    const card = home.querySelector('main [data-store="fairfax"]')!;
    const links = card.querySelectorAll('details.call a[href^="tel:"]');
    expect(links.map((a) => a.getAttribute('href'))).toEqual(['tel:+17032676669', 'tel:+17032771081', 'tel:+17033597080']);
    expect(text(links[0])).toContain('Aritaum');
  });
});
