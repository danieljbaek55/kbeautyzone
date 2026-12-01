/** Only one "Call" chooser open at a time; Escape or a click outside closes it. Works without this script too (plain <details>). */
export function initCallChoosers(root: ParentNode): void {
  const all = () => Array.from(root.querySelectorAll<HTMLDetailsElement>('details.call'));
  for (const d of all()) {
    if (d.dataset.ready) continue;
    d.dataset.ready = '1';
    d.addEventListener('toggle', () => {
      if (d.open) for (const other of all()) if (other !== d) other.open = false;
    });
  }
  const doc = (root as Node).ownerDocument ?? (root as Document);
  if ((doc as Document & { __callChooser?: boolean }).__callChooser) return;
  (doc as Document & { __callChooser?: boolean }).__callChooser = true;
  doc.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    for (const d of all()) {
      if (!d.open) continue;
      d.open = false;
      d.querySelector<HTMLElement>('summary')?.focus();
    }
  });
  doc.addEventListener('click', (e) => {
    for (const d of all()) if (d.open && !d.contains(e.target as Node)) d.open = false;
  });
}
