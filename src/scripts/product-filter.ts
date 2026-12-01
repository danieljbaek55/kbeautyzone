/** Category + brand filters on /products/, kept in the URL so filtered views can be shared. */
export function initProductFilter(root: Document | ParentNode = document, loc: Location = window.location): void {
  const form = root.querySelector<HTMLFormElement>('[data-filters]');
  const cards = Array.from(root.querySelectorAll<HTMLElement>('[data-products] [data-category]'));
  const empty = root.querySelector<HTMLElement>('[data-empty]');
  const count = root.querySelector<HTMLElement>('[data-count]');
  if (!form) return;
  const selects = Array.from(form.querySelectorAll<HTMLSelectElement>('select'));

  const params = new URLSearchParams(loc.search);
  for (const s of selects) {
    const v = params.get(s.name);
    if (v && [...s.options].some((o) => o.value === v)) s.value = v;
  }

  const apply = () => {
    const want = Object.fromEntries(selects.map((s) => [s.name, s.value]));
    let shown = 0;
    for (const c of cards) {
      const ok = (!want.category || c.dataset.category === want.category) && (!want.brand || c.dataset.brand === want.brand);
      c.hidden = !ok;
      if (ok) shown++;
    }
    if (empty) empty.hidden = shown > 0;
    if (count) count.textContent = `${shown} product${shown === 1 ? '' : 's'}`;
    const q = new URLSearchParams(Object.entries(want).filter(([, v]) => v));
    const qs = q.toString();
    history.replaceState(null, '', `${loc.pathname}${qs ? `?${qs}` : ''}`);
  };
  form.addEventListener('change', apply);
  form.addEventListener('submit', (e) => e.preventDefault());
  apply();
}
