import { beforeEach, describe, expect, it } from 'vitest';
import { initStoreStatus } from '../../src/scripts/store-status';
import { storeListHtml } from './fixtures';

beforeEach(() => { document.body.innerHTML = storeListHtml(); });

describe('live store status', () => {
  it('shows open with closing time during hours', () => {
    initStoreStatus(document, new Date('2026-12-02T16:00:00Z'));
    const labels = [...document.querySelectorAll('[data-status]')].map((e) => e.textContent);
    expect(labels).toEqual(Array(4).fill('Open · until 7:30 PM'));
    expect(document.querySelector('[data-store="fairfax"]')!.getAttribute('data-open')).toBe('true');
  });
  it('reveals a status line that is hidden until JavaScript runs', () => {
    document.querySelector('[data-status]')!.setAttribute('hidden', '');
    initStoreStatus(document, new Date('2026-12-02T16:00:00Z'));
    expect((document.querySelector('[data-status]') as HTMLElement).hidden).toBe(false);
  });
  it('shows closed before opening', () => {
    initStoreStatus(document, new Date('2026-12-02T14:00:00Z'));
    expect(document.querySelector('[data-status]')!.textContent).toBe('Closed · opens 10 AM');
    expect(document.querySelector('[data-store="fairfax"]')!.getAttribute('data-open')).toBe('false');
  });
});
