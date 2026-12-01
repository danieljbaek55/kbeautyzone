import { beforeEach, describe, expect, it } from 'vitest';
import { initCallChoosers } from '../../src/scripts/call-chooser';

beforeEach(() => {
  document.body.innerHTML = `
    <details class="call" id="a"><summary>Call</summary><a href="tel:+1">x</a></details>
    <details class="call" id="b"><summary>Call</summary><a href="tel:+2">y</a></details>`;
  initCallChoosers(document);
});
const a = () => document.getElementById('a') as HTMLDetailsElement;
const b = () => document.getElementById('b') as HTMLDetailsElement;

describe('call chooser', () => {
  it('opening one closes the other', () => {
    a().open = true;
    a().dispatchEvent(new Event('toggle'));
    b().open = true;
    b().dispatchEvent(new Event('toggle'));
    expect(a().open).toBe(false);
    expect(b().open).toBe(true);
  });
  it('Escape returns focus to the Call button', () => {
    a().open = true;
    a().dispatchEvent(new Event('toggle'));
    (a().querySelector('a') as HTMLElement).focus();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(document.activeElement).toBe(a().querySelector('summary'));
  });
  it('clicking outside closes it', () => {
    a().open = true;
    a().dispatchEvent(new Event('toggle'));
    document.body.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(a().open).toBe(false);
  });
  it('clicking inside keeps it open', () => {
    a().open = true;
    a().querySelector('a')!.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(a().open).toBe(true);
  });
  it('Escape closes an open chooser', () => {
    a().open = true;
    a().dispatchEvent(new Event('toggle'));
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(a().open).toBe(false);
  });
});
