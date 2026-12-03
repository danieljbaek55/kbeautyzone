import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { BASE, DIST, loadPage, text } from './helpers';
import sources from '../../scripts/products/sources.json';
import { featuredProducts } from '../../src/lib/data';

function allHtml(dir = DIST): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? allHtml(p) : p.endsWith('.html') ? [p] : [];
  });
}

describe('store pages', () => {
  const ff = loadPage('/stores/fairfax/');
  it('Fairfax has JSON-LD, title, three counters and brands', () => {
    const ld = JSON.parse(ff.querySelector('script[type="application/ld+json"]')!.textContent);
    expect(ld.name).toBe('K-Beauty Zone Fairfax');
    expect(text(ff.querySelector('title'))).toBe('K-Beauty Zone Fairfax · Aritaum & Nature Collection inside H Mart');
    expect(ff.querySelectorAll('main a[href^="tel:"]').length).toBeGreaterThanOrEqual(3);
    expect(text(ff.querySelector('main'))).toContain('Sulwhasoo');
    expect(ff.querySelectorAll('main img').length).toBeGreaterThanOrEqual(1);
  });
  it('Centreville says "Inside H Mart" and uses the type card, not a photo', () => {
    const c = loadPage('/stores/centreville/');
    expect(text(c.querySelector('main'))).toContain('Inside H Mart');
    expect(c.querySelector('main .typecard')).not.toBeNull();
    expect(c.querySelectorAll('main img').length).toBe(0);
    expect(text(c.querySelector('main'))).toContain('Clé de Peau');
  });
  it('stores index: Call menus open toward the left (links are right-aligned)', () => {
    const s = loadPage('/stores/');
    for (const d of s.querySelectorAll('[data-store-list] details.call')) expect(d.classList.contains('align-end')).toBe(true);
  });
  it('stores index lists all four with use-my-location', () => {
    const s = loadPage('/stores/');
    expect(s.querySelectorAll('[data-store-list] > [data-store]').length).toBe(4);
    expect(s.querySelector('[data-use-location]')).not.toBeNull();
  });
  it('stores index: Use my location is its own outlined button, not tucked into the sentence', () => {
    const s = loadPage('/stores/');
    const b = s.querySelector('.page-head [data-use-location]')!;
    expect(b.closest('p')).toBeNull();
    expect(b.classList.contains('btn')).toBe(true);
    expect(b.classList.contains('btn-outline')).toBe(true);
    expect(b.parentNode.classList.contains('intro')).toBe(true);
  });
  it('stores index: the button sits at the right on desktop and under the text on phones', () => {
    const css = pageCss('stores');
    expect(css).toMatch(/\.intro\[data-astro-cid-[a-z0-9]+\]\{display:flex;align-items:center;justify-content:space-between;/);
    expect(css).toMatch(/@media\s*\(max-width:\s*760px\)\{\.intro\[data-astro-cid-[a-z0-9]+\]\{flex-direction:column;align-items:flex-start/);
  });
});

describe('call chooser on store pages', () => {
  it('opens toward the left so it never runs off a phone screen', () => {
    for (const slug of ['fairfax', 'centreville', 'ellicott-city']) {
      expect(loadPage(`/stores/${slug}/`).querySelector('main details.call')!.classList.contains('align-end')).toBe(true);
    }
  });
});

describe('products page', () => {
  const p = loadPage('/products/');
  it('says the list is a sample, not everything we carry', () => {
    expect(text(p.querySelector('.page-head'))).toMatch(/sample of what we carry/i);
    expect(text(p.querySelector('.page-head'))).toMatch(/ask us in store/i);
  });
  it('has a labeled search box, and every card carries brand + name for it', () => {
    const q = p.querySelector('[data-filters] input[type="search"][name="q"]')!;
    expect(q).not.toBeNull();
    expect(text(q.closest('label'))).toContain('Search');
    const card = p.querySelector('[data-products] article.product')!;
    const brand = text(card.querySelector('.bb')).toLowerCase();
    const name = text(card.querySelector('h3')).toLowerCase();
    expect(card.getAttribute('data-search')).toBe(`${brand} ${name}`);
  });
  it('the no-results message points people to the store', () => {
    expect(text(p.querySelector('[data-empty]'))).toMatch(/ask us in store/i);
  });
  it('says to call ahead', () => {
    expect(text(p.querySelector('main'))).toContain('Selection varies by store, so call ahead to check.');
  });
  it('includes the Menokin bubble mask', () => {
    expect(text(p.querySelector('[data-brand="menokin"]'))).toContain('30 Seconds Quick Bubble Mask');
  });
  it('has category and brand filters', () => {
    expect(p.querySelector('select[name="category"]')).not.toBeNull();
    expect(p.querySelector('select[name="brand"]')).not.toBeNull();
  });
});

describe('brands, edit, about, 404', () => {
  it('brands page groups by the five counters', () => {
    const b = loadPage('/brands/');
    expect(text(b.querySelector('main'))).toContain('Menokin');
    expect(b.querySelectorAll('main section h2').map((h) => text(h))).toEqual(['Aritaum', 'Nature Collection', 'Shiseido', 'Clé de Peau Beauté', 'K-Beauty Zone Collection']);
  });
  it('edit page lists featured products (or a placeholder)', () => {
    const e = loadPage('/edit/');
    expect(e.querySelectorAll('main article.product').length).toBe(featuredProducts.length);
  });
  describe('about page', () => {
    const a = loadPage('/about/');
    it('leads with a big Family-owned headline', () => {
      expect(text(a.querySelector('main h1')).replace(/\s/g, '')).toContain('Family-owned');
    });
    it('shows the real team photo', () => {
      expect(a.querySelector('main .intro img')!.getAttribute('src')).toMatch(/fairfax-aritaum-counter/);
    });
    it('has three cards for the three promises', () => {
      const cards = a.querySelectorAll('main .pillar');
      expect(cards.map((c) => text(c.querySelector('h2')))).toEqual(['Authorized dealer', 'Inside H Mart', 'Local & personal']);
    });
    it('ends like the home page story: label, serif line, underlined link (no black button)', () => {
      const end = a.querySelector('main .cta')!;
      expect(text(end.querySelector('.label'))).toBe('Visit us');
      expect(text(end.querySelector('p.lede.serif'))).toMatch(/^Come say hello\./);
      expect(end.querySelector('a.textlink[href$="stores/"]')).not.toBeNull();
      expect(end.querySelector('.btn')).toBeNull();
    });
    it('a full-width line separates the cards from the ending, like on home', () => {
      const prev = a.querySelector('main .cta')!.previousElementSibling!;
      expect(prev.classList.contains('rule-b')).toBe(true);
      expect(prev.classList.contains('wrap')).toBe(false);
      expect(prev.querySelector('.pillars')).not.toBeNull();
    });
    it('has the store facts and a way to find a store', () => {
      expect(text(a.querySelector('main .facts'))).toContain('4');
      expect(a.querySelector(`main a[href$="stores/"]`)).not.toBeNull();
    });
  });
  it('404 page exists, is noindex and has no canonical', () => {
    const nf = loadPage('/404.html');
    expect(text(nf.querySelector('main'))).toContain('Find a store');
    expect(nf.querySelector('meta[name="robots"]')!.getAttribute('content')).toContain('noindex');
    expect(nf.querySelector('link[rel="canonical"]')).toBeNull();
  });
  it('store pages show hours once without JS (live status starts hidden)', () => {
    expect(loadPage('/stores/fairfax/').querySelector('main [data-status]')!.hasAttribute('hidden')).toBe(true);
  });
});

describe('site-wide guardrails', () => {
  const hosts = (sources as { kind: string; base?: string; urls?: string[] }[]).flatMap((s) =>
    s.base ? [new URL(s.base).hostname] : (s.urls ?? []).map((u) => new URL(u).hostname),
  );
  for (const file of allHtml()) {
    const html = readFileSync(file, 'utf8');
    const rel = file.slice(DIST.length);
    it(`${rel}: no links to brand stores, no prices, no buy buttons`, () => {
      for (const h of new Set(hosts)) expect(html).not.toMatch(new RegExp(`href="https?://${h.replace(/\./g, '\\.')}`));
      const visibleText = text(loadPage(rel));
      expect(visibleText).not.toMatch(/\$\s?\d/);
      expect(visibleText).not.toMatch(/\b(add to cart|buy now|checkout)\b/i);
      expect(visibleText, 'no em dashes in site copy').not.toContain('—');
      const meta = loadPage(rel).querySelectorAll('meta[content]').map((m) => m.getAttribute('content')!).join(' ');
      expect(meta, 'no em dashes in page descriptions').not.toContain('—');
    });
  }
});

/** Every style the built page ships: inlined <style> blocks plus linked CSS files. */
function pageCss(path: string): string {
  const { readdirSync, readFileSync } = require('node:fs');
  const { join } = require('node:path');
  const dist = join(__dirname, '../../dist');
  const html = readFileSync(join(dist, path, 'index.html'), 'utf8');
  const inline = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('');
  const files = readdirSync(join(dist, '_astro')).filter((f: string) => f.endsWith('.css')).map((f: string) => readFileSync(join(dist, '_astro', f), 'utf8')).join('');
  return inline + files;
}

describe('product filter dropdowns', () => {
  it('draw their own chevron with room on the right (native arrow sits against the edge)', () => {
    const rule = pageCss('products').match(/select\[data-astro-cid-[^\]]+\]\{font:[^}]*\}/)?.[0] ?? '';
    expect(rule).toMatch(/appearance:none/);
    expect(rule).toMatch(/no-repeat right 14px center/);
    expect(rule).toMatch(/padding:9px 40px 9px 12px/);
  });
});

describe('page header', () => {
  it('has the same space above and below', () => {
    const html = require('node:fs').readFileSync(require('node:path').join(__dirname, '../../dist/products/index.html'), 'utf8');
    const cid = html.match(/class="wrap inner" data-astro-cid-([a-z0-9]+)/)?.[1];
    const rule = pageCss('products').match(new RegExp(`\\.inner\\[data-astro-cid-${cid}\\]\\{padding:([^;}]*)`))?.[1];
    expect(rule).toBe('var(--sp-5) var(--pad)');
    expect(pageCss('products')).toContain(`.inner[data-astro-cid-${cid}]>[data-astro-cid-${cid}]:first-child{margin-top:0}`);
  });
});

describe('search engines', () => {
  it('home carries the business-wide data with name variants', () => {
    const h = loadPage('/');
    const lds = h.querySelectorAll('script[type="application/ld+json"]').map((s) => JSON.parse(s.textContent));
    const org = lds.find((d) => d['@type'] === 'Organization');
    expect(org?.alternateName).toContain('KBeauty Zone');
    const site = lds.find((d) => d['@type'] === 'WebSite');
    expect(site).toMatchObject({ name: 'K-Beauty Zone', url: 'https://www.kbeautyzone.com/' });
  });
  it('an empty Edit page is hidden from search and left out of the sitemap', () => {
    const { readFileSync } = require('node:fs');
    const { join } = require('node:path');
    const sitemap = readFileSync(join(__dirname, '../../dist/sitemap-0.xml'), 'utf8');
    const edit = loadPage('/edit/');
    const empty = featuredProducts.length === 0;
    expect(sitemap.includes('/edit/')).toBe(!empty);
    expect(edit.querySelector('meta[name="robots"][content="noindex"]') !== null).toBe(empty);
  });
});

describe('site icon (what Google shows next to the result)', () => {
  const { existsSync } = require('node:fs');
  const { join } = require('node:path');
  const dist = join(__dirname, '../../dist');
  const h = loadPage('/');
  it('ships favicon.ico at the site root, plus 48/192 PNGs and an Apple touch icon', () => {
    for (const f of ['favicon.ico', 'icon-48.png', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png']) expect(existsSync(join(dist, f)), f).toBe(true);
    expect(existsSync(join(dist, 'favicon.svg'))).toBe(false);
  });
  it('the head points at them with sizes', () => {
    const icons = h.querySelectorAll('link[rel="icon"]').map((l) => `${l.getAttribute('href')!.replace(BASE, '/')} ${l.getAttribute('sizes')}`);
    expect(icons).toEqual(['/favicon.ico 48x48', '/icon-48.png 48x48', '/icon-192.png 192x192']);
    expect(h.querySelector('link[rel="apple-touch-icon"]')!.getAttribute('href')).toBe(`${BASE}apple-touch-icon.png`);
  });
  it('business data uses the square logo', () => {
    const org = h.querySelectorAll('script[type="application/ld+json"]').map((s) => JSON.parse(s.textContent)).find((d) => d['@type'] === 'Organization');
    expect(org.logo).toBe('https://www.kbeautyzone.com/icon-512.png');
  });
});
