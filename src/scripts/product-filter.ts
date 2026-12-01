/** Search + category + brand filters on /products/, kept in the URL so filtered views can be shared. */

/** Lowercase and strip accents, so "cle de peau" matches "Clé de Peau". */
export const fold = (s: string): string => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export function initProductFilter(root: Document | ParentNode = document, loc: Location = window.location): void {
  const form = root.querySelector<HTMLFormElement>('[data-filters]');
  const cards = Array.from(root.querySelectorAll<HTMLElement>('[data-products] [data-category]'));
  const empty = root.querySelector<HTMLElement>('[data-empty]');
  const count = root.querySelector<HTMLElement>('[data-count]');
  if (!form) return;
  const selects = Array.from(form.querySelectorAll<HTMLSelectElement>('select'));
  const search = form.querySelector<HTMLInputElement>('input[name="q"]');
  const haystack = new Map(cards.map((c) => [c, fold(c.dataset.search ?? '')]));

  const params = new URLSearchParams(loc.search);
  for (const s of selects) {
    const v = params.get(s.name);
    if (v && [...s.options].some((o) => o.value === v)) s.value = v;
  }
  if (search) search.value = params.get('q') ?? '';

  const apply = () => {
    const want = Object.fromEntries(selects.map((s) => [s.name, s.value]));
    const q = (search?.value ?? '').trim();
    const words = fold(q).split(/\s+/).filter(Boolean);
    let shown = 0;
    for (const c of cards) {
      const hay = haystack.get(c)!;
      const ok =
        (!want.category || c.dataset.category === want.category) &&
        (!want.brand || c.dataset.brand === want.brand) &&
        words.every((w) => hay.includes(w));
      c.hidden = !ok;
      if (ok) shown++;
    }
    if (empty) empty.hidden = shown > 0;
    if (count) count.textContent = `${shown} product${shown === 1 ? '' : 's'}`;
    const url = new URLSearchParams(Object.entries({ q, ...want }).filter(([, v]) => v));
    const qs = url.toString();
    history.replaceState(null, '', `${loc.pathname}${qs ? `?${qs}` : ''}`);
  };
  form.addEventListener('change', apply);
  form.addEventListener('input', apply);
  form.addEventListener('submit', (e) => e.preventDefault());
  apply();
}
