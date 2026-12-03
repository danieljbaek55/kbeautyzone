import { describe, expect, it } from 'vitest';
import { BASE, loadPage, text } from './helpers';
import { products, brands, stores } from '../../src/lib/data';
import { homePicks } from '../../src/lib/catalog';

const home = loadPage('/');
const main = home.querySelector('main')!;
const AI = /(Fairfax1|Fairfax2|Ellicott1|Ellicott2|Fredrick|Centreville\.png|ChatGPT|BannerImage|Logo\.png)/i;

describe('home hero', () => {
  it('has the Korean kicker, headline and store CTA', () => {
    const hero = main.querySelector('.hero')!;
    expect(text(hero)).toContain('아름다움을 가까이');
    expect(text(hero.querySelector('h1'))).toBe('Korean beauty, in person.');
    expect(hero.querySelector(`a[href="${BASE}stores/"]`)).not.toBeNull();
  });
  it('only claims what is true: authorized for Aritaum and Nature Collection, no Clé de Peau over Fairfax photos', () => {
    const hero = text(main.querySelector('.hero'));
    expect(hero).toContain('Authorized Aritaum and Nature Collection counters');
    expect(hero).not.toMatch(/Shiseido counters/);
    expect(text(main.querySelector('.hero .cap'))).not.toContain('Clé de Peau');
    expect(home.querySelector('meta[name="description"]')!.getAttribute('content')).not.toMatch(/Nature Collection,? (and|&) Shiseido/);
  });
  it('hidden elements stay hidden even when a component sets display', () => {
    const { readdirSync, readFileSync } = require('node:fs');
    const { join } = require('node:path');
    const dir = join(__dirname, '../../dist/_astro');
    const allCss = readdirSync(dir).filter((f: string) => f.endsWith('.css')).map((f: string) => readFileSync(join(dir, f), 'utf8')).join('');
    expect(allCss).toMatch(/\[hidden\]\s*{\s*display:\s*none\s*!important/);
  });
  it('hero location button scrolls to the store list', () => {
    expect(main.querySelector('.hero [data-use-location]')!.hasAttribute('data-scroll')).toBe(true);
  });
  it('hero location button is plain text, no emoji', () => {
    expect(text(main.querySelector('.hero [data-use-location]'))).toBe('Use my location');
  });
  it('uses the real Fairfax counter photo', () => {
    expect(main.querySelector('.hero img')!.getAttribute('src')).toMatch(/fairfax-aritaum-counter/);
  });
});

describe('home store strip', () => {
  const cards = main.querySelectorAll('[data-store-list] > [data-store]');
  it('shows the four stores in order', () => {
    expect(cards.map((c) => c.getAttribute('data-store'))).toEqual(['fairfax', 'centreville', 'ellicott-city', 'frederick']);
  });
  it('each has Directions to Maps in a new tab and a no-JS hours fallback', () => {
    for (const [i, c] of cards.entries()) {
      const a = c.querySelector('a.directions')!;
      expect(a.getAttribute('href')).toBe(stores[i].mapsUrl);
      expect(a.getAttribute('target')).toBe('_blank');
      expect(a.getAttribute('rel')).toContain('noopener');
      expect(text(c.querySelector('[data-status]'))).toBe('Daily 10 AM – 7:30 PM');
    }
  });
  it('Frederick dials directly; Fairfax offers three counters', () => {
    expect(main.querySelector('[data-store="frederick"] a[href="tel:+12408314957"]')).not.toBeNull();
    expect(main.querySelectorAll('[data-store="fairfax"] details.call a[href^="tel:"]').length).toBe(3);
  });
  it('sits flush under the hero: no "Our stores" label or second Use my location button', () => {
    const strip = main.querySelector('#stores')!;
    expect(text(strip)).not.toContain('매장 안내');
    expect(strip.querySelector('.head')).toBeNull();
    expect(strip.querySelector('[data-use-location]')).toBeNull();
    expect(main.querySelectorAll('[data-use-location]').length).toBe(1);
  });
  it('Centreville says "Inside H Mart" without a wrong location', () => {
    expect(text(main.querySelector('[data-store="centreville"]'))).toContain('Inside H Mart');
    expect(text(main.querySelector('[data-store="centreville"]'))).not.toContain('food court');
  });
});

describe('rest of home', () => {
  it('never shows an AI-generated image', () => {
    for (const img of home.querySelectorAll('img')) expect(img.getAttribute('src') ?? '').not.toMatch(AI);
  });
  it('brand row sets brand names in type', () => {
    const row = text(main.querySelector('.brand-row'));
    expect(row).toContain('Sulwhasoo');
    expect(row).toContain('Clé de Peau');
    expect(main.querySelectorAll('.brand-row img').length).toBe(0);
  });
  it('shows a few products from different brands, linking to all products', () => {
    const row = main.querySelector('.shelf-row')!;
    const ids = homePicks(products, brands, 8).map((p) => p.brand);
    expect(row.querySelectorAll('.product').map((c) => c.getAttribute('data-brand'))).toEqual(ids);
    expect(ids.length).toBe(8);
    expect(row.querySelector(`a[href="${BASE}products/"]`)).not.toBeNull();
  });
  it('has the Our Story teaser linking to /about/', () => {
    expect(main.querySelector(`.story a[href="${BASE}about/"]`)).not.toBeNull();
  });
});

describe('seen on Instagram', () => {
  const sec = main.querySelector('.social')!;
  it('shows both Reels as Instagram previews that link out without JS', () => {
    const posts = sec.querySelectorAll('blockquote.instagram-media');
    expect(posts.map((q) => q.getAttribute('data-instgrm-permalink'))).toEqual(['https://www.instagram.com/reel/DS7cE_tAUm8/', 'https://www.instagram.com/reel/DSpaeqRjsTC/']);
    for (const q of posts) expect(q.querySelector('a[href^="https://www.instagram.com/reel/"]')).not.toBeNull();
  });
  it('just a title beside the Reels: no product card, featuring line or store link', () => {
    expect(text(sec.querySelector('.hd h2'))).toContain('Seen on Instagram');
    expect(text(sec)).not.toContain('Featuring');
    expect(sec.querySelector('.hd a')).toBeNull();
    expect(sec.querySelector('.product')).toBeNull();
  });
  it('has a short line under the title saying where to try these', () => {
    const blurb = text(sec.querySelector('.hd p.blurb'));
    expect(blurb).toMatch(/try them in person/i);
    expect(blurb.length).toBeLessThan(120);
  });
  it('does not put Instagram\'s script in the page; it loads when the section is near', () => {
    expect(home.querySelector('script[src*="instagram.com"]')).toBeNull();
  });
});
