import { beforeEach, describe, expect, it } from 'vitest';
import { initProductFilter } from '../../src/scripts/product-filter';

const html = `
<form data-filters>
  <input type="search" name="q" />
  <select name="category"><option value="">All</option><option value="sunscreen">Sunscreen</option><option value="serum">Serum</option></select>
  <select name="brand"><option value="">All</option><option value="cosrx">COSRX</option><option value="anua">Anua</option></select>
</form>
<p data-count></p>
<div data-products>
  <article data-category="sunscreen" data-brand="cosrx" data-search="cosrx aloe soothing sun cream" id="p1"></article>
  <article data-category="serum" data-brand="cosrx" data-search="cosrx advanced snail 96 mucin power essence" id="p2"></article>
  <article data-category="serum" data-brand="anua" data-search="clé de peau the serum" id="p3"></article>
</div>
<p data-empty hidden>Nothing here yet. Ask us in store.</p>`;
const visible = () => [...document.querySelectorAll<HTMLElement>('[data-products] article')].filter((a) => !a.hidden).map((a) => a.id);
const select = (name: string, value: string) => {
  const s = document.querySelector<HTMLSelectElement>(`select[name="${name}"]`)!;
  s.value = value;
  s.dispatchEvent(new Event('change', { bubbles: true }));
};

const search = (value: string) => {
  const i = document.querySelector<HTMLInputElement>('input[name="q"]')!;
  i.value = value;
  i.dispatchEvent(new Event('input', { bubbles: true }));
};

beforeEach(() => {
  document.body.innerHTML = html;
  history.replaceState(null, '', '/products/');
});

describe('product filter', () => {
  it('filters by category and mirrors it in the URL', () => {
    initProductFilter(document);
    select('category', 'sunscreen');
    expect(visible()).toEqual(['p1']);
    expect(location.search).toBe('?category=sunscreen');
  });
  it('pre-filters from the URL', () => {
    history.replaceState(null, '', '/products/?brand=cosrx');
    initProductFilter(document);
    expect(visible()).toEqual(['p1', 'p2']);
    expect(document.querySelector<HTMLSelectElement>('select[name="brand"]')!.value).toBe('cosrx');
  });
  it('shows the empty state when nothing matches', () => {
    initProductFilter(document);
    select('category', 'sunscreen');
    select('brand', 'anua');
    expect(visible()).toEqual([]);
    expect(document.querySelector<HTMLElement>('[data-empty]')!.hidden).toBe(false);
  });
  it('clearing filters shows everything and cleans the URL', () => {
    history.replaceState(null, '', '/products/?category=serum');
    initProductFilter(document);
    select('category', '');
    expect(visible()).toEqual(['p1', 'p2', 'p3']);
    expect(location.search).toBe('');
  });
});

describe('product search', () => {
  it('matches every word, in any order, ignoring case', () => {
    initProductFilter(document);
    search('Snail COSRX');
    expect(visible()).toEqual(['p2']);
  });
  it('ignores accents, so "cle de peau" finds Clé de Peau', () => {
    initProductFilter(document);
    search('cle de peau');
    expect(visible()).toEqual(['p3']);
  });
  it('combines with the dropdowns and keeps the search in the URL', () => {
    initProductFilter(document);
    select('brand', 'cosrx');
    search('sun');
    expect(visible()).toEqual(['p1']);
    expect(new URLSearchParams(location.search).get('q')).toBe('sun');
    expect(new URLSearchParams(location.search).get('brand')).toBe('cosrx');
  });
  it('restores the search from the URL', () => {
    history.replaceState(null, '', '/products/?q=mucin');
    initProductFilter(document);
    expect(document.querySelector<HTMLInputElement>('input[name="q"]')!.value).toBe('mucin');
    expect(visible()).toEqual(['p2']);
  });
  it('no match shows the empty state; clearing brings everything back', () => {
    initProductFilter(document);
    search('lipstick');
    expect(visible()).toEqual([]);
    expect(document.querySelector<HTMLElement>('[data-empty]')!.hidden).toBe(false);
    search('  ');
    expect(visible()).toEqual(['p1', 'p2', 'p3']);
    expect(location.search).toBe('');
  });
});
