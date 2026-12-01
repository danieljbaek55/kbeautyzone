import { getStoreStatus } from '../lib/hours';
import type { Store } from '../lib/catalog';

/** Replace the server-rendered hours summary with live "Open · until …" status. */
export function initStoreStatus(root: ParentNode, now: Date = new Date()): void {
  for (const el of Array.from(root.querySelectorAll<HTMLElement>('[data-store][data-hours]'))) {
    const src = JSON.parse(el.dataset.hours!) as Pick<Store, 'hours' | 'overrides'>;
    const status = getStoreStatus(src, now);
    el.dataset.open = String(status.open);
    const label = el.querySelector('[data-status]');
    if (label) {
      label.textContent = status.label;
      (label as HTMLElement).hidden = false;
    }
  }
}
