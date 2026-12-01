import { beforeEach, describe, expect, it } from 'vitest';
import { initProductFilter } from '../../src/scripts/product-filter';

const html = `
<form data-filters>
  <select name="category"><option value="">All</option><option value="sunscreen">Sunscreen</option><option value="serum">Serum</option></select>
  <select name="brand"><option value="">All</option><option value="cosrx">COSRX</option><option value="anua">Anua</option></select>
</form>
<p data-count></p>
<div data-products>
  <article data-category="sunscreen" data-brand="cosrx" id="p1"></article>
  <article data-category="serum" data-brand="cosrx" id="p2"></article>
  <article data-category="serum" data-brand="anua" id="p3"></article>
</div>
<p data-empty hidden>Nothing here yet — ask us in store.</p>`;
const visible = () => [...document.querySelectorAll<HTMLElement>('[data-products] article')].filter((a) => !a.hidden).map((a) => a.id);
const select = (name: string, value: string) => {
  const s = document.querySelector<HTMLSelectElement>(`select[name="${name}"]`)!;
  s.value = value;
  s.dispatchEvent(new Event('change', { bubbles: true }));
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
