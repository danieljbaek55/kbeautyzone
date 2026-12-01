/** Only one "Call" chooser open at a time; Escape closes. Works without this script too (plain <details>). */
export function initCallChoosers(root: ParentNode): void {
  const all = () => Array.from(root.querySelectorAll<HTMLDetailsElement>('details.call'));
  for (const d of all()) {
    d.addEventListener('toggle', () => {
      if (d.open) for (const other of all()) if (other !== d) other.open = false;
    });
  }
  const doc = (root as Node).ownerDocument ?? (root as Document);
  doc.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') for (const d of all()) d.open = false;
  });
}
